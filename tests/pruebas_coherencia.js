/* La app cumple su sistema de diseno (HU-61): el ambar y el rojo solo donde
   significan algo, radios y letra de los tokens, cada tarjeta con su filo en los
   dos temas, un solo margen lateral y los textos escritos igual en todas partes.
   Se miran reglas (que token, que se alinea con que), nunca px de una letra. */
(function(){
  const F=Fixtures,TEMAS=["light","dark"];
  const css=(app,el,seudo)=>app.w.getComputedStyle(el,seudo||null);
  /* pone el tema, corre fn y deja el oscuro, que es el de las demas pruebas */
  const enTema=(app,t,fn)=>{app.doc.documentElement.setAttribute("data-theme",t);
    try{return fn();}finally{app.doc.documentElement.setAttribute("data-theme","dark");}};
  /* lo que vale un token en el tema puesto, como lo devuelve getComputedStyle */
  function tono(app,v){const i=app.doc.createElement("i");i.style.color="var("+v+")";app.doc.body.appendChild(i);
    const c=css(app,i).color;i.remove();return c;}
  /* una pieza suelta con las clases que se pidan, dentro de una tarjeta */
  function pieza(app,html,fn){const c=app.doc.createElement("div");c.className="chartcard";c.innerHTML=html;app.$("#progress").appendChild(c);
    try{return fn(c.firstElementChild);}finally{c.remove();}}
  const rgb=c=>c.match(/[\d.]+/g).slice(0,3).map(Number);
  const luz=c=>{const [r,g,b]=rgb(c).map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4);});return .2126*r+.7152*g+.0722*b;};
  const contraste=(a,b)=>{const x=luz(a),y=luz(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  /* todas las reglas de la hoja de la app, tambien las de dentro de @media,
     @supports y @container */
  function reglas(app){const l=[];
    const baja=rs=>Array.from(rs).forEach(r=>{if(r.selectorText&&r.style)l.push({sel:r.selectorText.replace(/\s+/g," "),txt:r.style.cssText});
      if(r.cssRules&&r.cssRules.length)baja(r.cssRules);});
    Array.from(app.doc.styleSheets).forEach(h=>{let rs=null;try{rs=h.cssRules;}catch(e){}if(rs)baja(rs);});
    return l;}
  const abre=(app,v)=>{app.$('.nav .tab[data-v="'+v+'"]').click();};
  const fuente=()=>Pruebas.fuente();

  escenario("Coherencia · el color significa algo (HU-61)",F.dueno,()=>{
    /* los sitios del ambar y del rojo: uno nuevo tiene que entrar aqui y en
       DISENO 1.3, o usar otro color */
    const AMBAR=/^(\.gbtn\.rest|\.streak \.fl|\.setline(\.pop)?\.pr|\.prtag|\.toast\.pr \.ic|\.doneprs|\.doneok|\.ring\.rest|\.prrow \.prv|\.planopt \.em\.rest|\.fcifras \.rec)/,
      ROJO=/^(\.minibtn\.danger|\.danger|\.toast \.ic\.borrado|\.gbtn\.fin\.rojo)$/;
    const malos=(app,token,si)=>[...new Set(reglas(app).filter(r=>token.test(r.txt)&&!/^:root/.test(r.sel))
      .flatMap(r=>r.sel.split(",").map(s=>s.trim())).filter(s=>!si.test(s)))];
    test("el ámbar solo sale en racha, récord y descanso",app=>{
      expect(malos(app,/var\(--(energy|rest)/,AMBAR)).toEqual([]);});
    test("el rojo solo sale en lo que borra o descarta",app=>{
      expect(malos(app,/var\(--danger/,ROJO)).toEqual([]);});
    test("la curva sobre la tarjeta oscura usa los colores de esa tarjeta en los dos temas: relleno translúcido y línea celeste",app=>{
      abre(app,"progress");const v=app.$(".heroP svg"),alfa=c=>{const n=c.match(/[\d.]+/g);return n.length>3?+n[3]:1;};
      TEMAS.forEach(t=>enTema(app,t,()=>{const cel=tono(app,"--hero-accent");
        expect([t,css(app,v.querySelector("polyline")).stroke]).toEqual([t,cel]);
        [["path","fill",.25],["line","stroke",.35]].forEach(([s,q,max])=>{const c=css(app,v.querySelector(s))[q];expect([t,s,c,alfa(c)<=max]).toEqual([t,s,c,true]);});}));});
    test("los avisos, los cambios a la baja y lo opcional van en neutro y se leen en los dos temas",app=>{
      TEMAS.forEach(t=>enTema(app,t,()=>{
        [["callout"],["caveatbox"],["optbox warm"],["delta down"],["delta"],["badge b-opcional"]].forEach(([c])=>
          pieza(app,'<span class="'+c+'">Texto</span>',e=>{const s=css(app,e),que=t+" ."+c;
            expect([que,s.color===tono(app,"--tx2")||s.color===tono(app,"--mut")]).toEqual([que,true]);
            expect([que,contraste(s.color,s.backgroundColor)>=4.5]).toEqual([que,true]);}));
        pieza(app,'<button class="exnote pain">Molestia</button>',e=>{
          expect([t,css(app,e).color,css(app,e).backgroundColor]).toEqual([t,tono(app,"--primary-ink"),tono(app,"--primary-tint")]);});
        pieza(app,'<div class="acterr">Escribe los minutos</div>',e=>expect([t,css(app,e).color]).toEqual([t,tono(app,"--tx")]));}));});
    test("una pastilla neutra se distingue de la caja hundida del resumen del mes",app=>{
      TEMAS.forEach(t=>enTema(app,t,()=>pieza(app,'<div class="mscell"><i class="delta down">−2</i></div>',e=>{
        expect([t,css(app,e.firstElementChild).backgroundColor!==css(app,e).backgroundColor]).toEqual([t,true]);})));});
    test("en las barras por músculo, cobalto es cumplido y lo demás un neutro",app=>{
      TEMAS.forEach(t=>enTema(app,t,()=>{
        const de=c=>pieza(app,'<div class="mrow"><span class="mtrack"><i class="mfill '+c+'"></i></span></div>',e=>css(app,e.querySelector("i")).backgroundColor);
        expect([t,de("ok"),de("mid"),de("low")]).toEqual([t,tono(app,"--primary"),tono(app,"--ctl-line"),tono(app,"--ctl-line")]);}));});
    test("el icono del aviso flotante es ámbar solo con un récord, y rojo solo al borrar",app=>{
      const de=(cls,ico)=>{const c=app.doc.createElement("div");c.className="toast"+cls;c.innerHTML='<i class="ic'+ico+'"></i>';app.doc.body.appendChild(c);
        const r=css(app,c.firstElementChild).color;c.remove();return r;};
      TEMAS.forEach(t=>enTema(app,t,()=>expect([t,de("",""),de(" pr",""),de(""," borrado")]).toEqual(
        [t,tono(app,"--hero-accent"),tono(app,"--energy-hero"),tono(app,"--danger-hero")])));});
    test("en Ajustes, añadir una hora no compite con el primario",app=>{
      app.ajuste("recordatorios");const b=app.$("#settings .addrow button");
      expect(css(app,b).backgroundColor).not.toBe(tono(app,"--primary"));});
    test("el icono de una opción sin familia va en su tinta, no en la del texto",app=>{
      TEMAS.forEach(t=>enTema(app,t,()=>pieza(app,'<div class="planopt"><span class="em"></span></div>',e=>
        expect([t,css(app,e.firstElementChild).color]).toEqual([t,tono(app,"--primary-ink")]))));});
  });

  escenario("Coherencia · tokens, filos y márgenes (HU-61)",F.dueno,()=>{
    test("ninguna variable de color, tamaño o tiempo se usa sin existir",async()=>{
      const s=(await fuente()).replace(/\/\*[\s\S]*?\*\//g,""),hay=new Set();
      for(const m of s.matchAll(/(--[a-z][\w-]*)\s*:/g))hay.add(m[1]);
      for(const m of s.matchAll(/setProperty\("(--[\w-]+)"/g))hay.add(m[1]);
      expect([...new Set([...s.matchAll(/var\((--[\w-]+)\)/g)].map(m=>m[1]).filter(v=>!hay.has(v)))]).toEqual([]);});
    test("ningún tamaño de letra ni radio escrito a mano",app=>{
      /* 2 y 3 px son los cuadritos del mapa de 12 semanas, menores que cualquier
         token */
      const rs=reglas(app);
      expect(rs.length).toBeGreaterThan(400);
      expect(rs.filter(r=>/(^|[ ;])font-size:\s*[\d.]+px/.test(r.txt)).map(r=>r.sel)).toEqual([]);
      const radio=r=>[...r.txt.matchAll(/border(?:-(?:top|bottom)-(?:left|right))?-radius:\s*([^;]+)/g)].map(m=>m[1]).join(" ");
      expect(rs.filter(r=>(radio(r).match(/[\d.]+px/g)||[]).some(x=>[0,2,3].indexOf(parseFloat(x))<0)).map(r=>r.sel+" "+radio(r))).toEqual([]);});
    test("cada tarjeta tiene su filo en los dos temas, y las filas de dentro solo la línea que las separa",app=>{
      abre(app,"home");
      const lados=el=>{const s=css(app,el);return ["Top","Right","Bottom","Left"].map(l=>s["border"+l+"Width"]).join(" ");};
      TEMAS.forEach(t=>enTema(app,t,()=>{
        const filo=tono(app,"--hairline");if(t==="dark")expect(filo).toBe(tono(app,"--line"));
        ["rcard","semcard","rlist","exgroup","dayblock","chartcard","cal"].forEach(c=>pieza(app,'<div class="'+c+'"></div>',e=>
          expect([t,c,lados(e),css(app,e).borderLeftColor]).toEqual([t,c,"1px 1px 1px 1px",filo])));
        const filas=(html,...bordes)=>pieza(app,html,e=>expect([t,html,...[...e.children].map(lados)]).toEqual([t,html,...bordes]));
        filas('<div class="rlist"><button class="rcard"></button><button class="rcard"></button></div>',"0px 0px 0px 0px","1px 0px 0px 0px");
        /* la racha, el riel y el resumen son filas de la tarjeta de la semana (HU-84) */
        filas('<div class="semcard"><div class="streak"></div><div class="week"></div><div class="recap"></div></div>',"0px 0px 0px 0px","1px 0px 0px 0px","1px 0px 0px 0px");
        filas('<div class="week"><div class="day"></div><div class="day"></div></div>',"0px 0px 0px 0px","0px 0px 0px 1px");
        filas('<div class="exgroup"><div class="blockt"></div><div class="ex"></div></div>',"0px 0px 1px 0px","1px 0px 0px 0px");
        filas('<div class="dayblock"><div class="hitem"></div><div class="daydet"></div></div>',"0px 0px 0px 0px","1px 0px 0px 0px");}));});
    test("los títulos de sección empiezan donde empieza su tarjeta: un solo margen lateral",app=>{
      [["home","#routines .grouptitle"],["progress","#progBody .grouptitle"],["settings","#settings .grouptitle"],["material","#settings .grouptitle"],["asistente","#settings .grouptitle"]].forEach(([v,s])=>{
        if(app.$("#"+v))abre(app,v);else app.ajuste(v);
        (v==="progress"?["resumen","ejercicios","cuerpo"]:[v]).forEach(q=>{if(q!==v)app.progreso(q);
        /* dentro de una tarjeta el rotulo es de su fila, no de una seccion */
        const l=app.$$(s).filter(x=>x.offsetParent&&x.nextElementSibling&&!(v==="progress"&&x.closest(".chartcard")));expect([q,l.length>0]).toEqual([q,true]);
        l.forEach(g=>{const n=g.nextElementSibling.getBoundingClientRect();if(!n.width)return;
          const d=Math.abs(g.getBoundingClientRect().left-n.left);
          expect([q,g.textContent.trim(),d<=1]).toEqual([q,g.textContent.trim(),true]);});});});});
    test("todas las semanas del calendario miden lo mismo, también la que empieza con huecos",app=>{
      abre(app,"history");
      try{[[2026,10],[2026,11],[2027,7]].forEach(([y,m])=>{app.ev("calY="+y+";calM="+m);app.w.renderHistory();
        const c=app.$$("#history .calcell"),filas=[];
        expect(c.some(x=>x.classList.contains("empty"))).toBe(true);
        c.forEach(x=>{const r=x.getBoundingClientRect(),f=filas.find(z=>Math.abs(z.y-r.top)<2);if(f)f.h=Math.max(f.h,r.height);else filas.push({y:r.top,h:r.height});});
        expect(filas.length).toBeGreaterThan(3);
        expect([y,m,Math.max(...filas.map(f=>f.h))-Math.min(...filas.map(f=>f.h))<=1]).toEqual([y,m,true]);});
      }finally{app.ev("calY=calM=calSel=null");}});
    test("la nota de un bloque no se pega a su cabecera",app=>{
      app.w.openRoutine("gym_empuje");
      const l=app.$$("#routine .exgroup > .bnota");expect(l.length).toBeGreaterThan(0);
      l.forEach(n=>{const s=css(app,n),t=app.doc.createRange();t.selectNodeContents(n);
        /* del texto a la cabecera, al menos lo mismo que al filo de abajo */
        expect(t.getBoundingClientRect().top-n.previousElementSibling.getBoundingClientRect().bottom>=parseFloat(s.paddingBottom)).toBe(true);
        expect(parseFloat(s.paddingTop)).toBeGreaterThan(0);});});
  });

  escenario("Coherencia · las cifras se escriben igual en todas partes (HU-61)",F.dueno,()=>{
    /* «10 %», con espacio: en la app habia de las dos */
    const PEGADO=/.{0,25}\d%.{0,10}/;
    test("los consejos y los pasos de los ejercicios llevan el % separado",app=>{
      const EX=app.ev("EX"),mal=[];
      Object.keys(EX).forEach(id=>{const m=JSON.stringify(EX[id]).match(PEGADO);if(m)mal.push(id+": "+m[0]);});
      expect(mal).toEqual([]);});
    test("en pantalla la cifra y su % no se separan de línea; en el dato el espacio es normal",app=>{
      const id="hack_squat",c=app.ev("EX")[id].coach;expect(c).toContain("70 %");
      const h=app.w.consejo("gym_pierna",id);expect(h).toContain("70\u00a0%");expect(h).not.toContain("70 %");});
    ["dueno","madre","dosAnos"].forEach(j=>test("Progreso, con los datos de «"+j+"»: ningún % pegado a su cifra",app=>{
      app.reiniciarMemoria();app.sembrar(F[j]);abre(app,"progress");
      const t=app.progresoEntero().textContent.replace(/\s+/g," ");if(j!=="madre")expect(t).toMatch(/\d %/);
      expect((t.match(PEGADO)||[""])[0]).toBe("");}));
    /* HU-100: era «Asistente» en unos sitios y «Entrenador» en otros. Lo que no lee nadie (los comentarios, lo que
       se le dice al modelo y la clave de su tema en Ajustes) se queda */
    test("un solo nombre para la ayuda con IA: nada de lo que se lee dice «asistente»",async()=>{
      const lee=u=>fetch("../"+u,{cache:"no-store"}).then(r=>r.text()),s=[await fuente(),await lee("entrenador.js")].join("\n").replace(/\/\*[\s\S]*?\*\//g,"").replace(/<!--[\s\S]*?-->/g,"")
        .replace(/^const IA_SIS_\w+=.*$/gm,"").replace(/"asistente"|\basistente:\{/g,"");
      expect(s.length).toBeGreaterThan(200000);expect(s.split("\n").filter(l=>/asistente/i.test(l)).map(l=>/.{0,40}asistente.{0,30}/i.exec(l)[0])).toEqual([]);});

    test("los textos escritos en el código, también (los porqués de la propuesta, Estancado)",async()=>{
      const s=(await fuente()).replace(/\/\*[\s\S]*?\*\//g,"").replace(/<style>[\s\S]*?<\/style>/,"");
      expect(s.match(/[^\n]{0,20}[a-záéíóúñ] \d+%[^\n]{0,15}/g)||[]).toEqual([]);});
    test("el resumen del mes dice hasta qué día compara, y nunca uno que ese mes no tuvo",app=>{
      const w=app.w,RD=w.Date,con=(y,m,d)=>{const t=new RD(y,m,d,10).getTime();
        w.Date=class extends RD{constructor(...a){if(a.length)super(...a);else super(t);}static now(){return t;}};
        try{const p=new RD(y,m-1,1);
          return (w.monthSummary([{date:F.ds(p),key:"gym_empuje"}],{}).match(/Comparado con [^.·]+/)||[""])[0].trim();}finally{w.Date=RD;}};
      expect(con(2026,10,22)).toBe("Comparado con los días 1 al 22 de octubre");
      expect(con(2026,10,1)).toBe("Comparado con el 1 de octubre");
      expect(con(2026,2,31)).toBe("Comparado con los días 1 al 28 de febrero");});
    test("el ritmo del peso lleva su signo, y sin cambio, ninguno",app=>{
      const de=kgw=>{const d=app.doc.createElement("div");d.innerHTML=app.w.progPeso({bw:[],rate:{cur:70,kgw:kgw,pct:kgw/.7},salud:false});return d.querySelector(".delta").textContent;};
      expect([de(.24),de(.01),de(-.01),de(0),de(-.31)]).toEqual(["+0,2 kg/sem","0 kg/sem","0 kg/sem","0 kg/sem","−0,3 kg/sem"]);});
  });

  /* ---- HU-103: una pantalla no dice lo contrario que otra, ni que ella misma ---- */
  const ZONA="UTC",JUEVES="2026-10-08T12:00:00Z",E="gym_empuje",T="gym_tiron",P="gym_pierna",M="postura_movilidad";
  const pon=(app,D)=>{app.reiniciarMemoria();app.sembrar(D);app.w.mergeCustom();};
  /* fn con la app en ese jueves; de: el juego de datos, hecho como si hoy fuera ese dia */
  const enJueves=(app,de,fn)=>app.enZona(ZONA,()=>{pon(app,Pruebas.conReloj(ZONA,JUEVES,de));return fn();},JUEVES);
  const limpio=t=>t.replace(/\s+/g," ").trim();
  /* una entrada del historial de hace n dias: hechos de base ejercicios principales */
  const entreno=(k,n,hechos,base,mas)=>{const d=F.momento(n,18,30),q=F.ds(d).split("-");
    return Object.assign({key:k,name:k,iso:d.toISOString(),day:"x",date:q[2]+"/"+q[1]+"/"+q[0],time:"18:30",sets:hechos*3,vol:0,exDone:hechos,exTotal:base,exBase:base,exBaseDone:hechos,dur:40,ids:[]},mas);};

  /* todo lo del plan en las semanas de ns (1, la pasada), y un registro de hace nueve para que las cuatro de antes cuenten */
  const PG=[E,null,T,null,P,null,null],conPlan=(app,ns,mas)=>{const D=Object.assign({rp_prefs:{goal:"masa",material:"gimnasio"},rp_plan:PG},mas);pon(app,D);const W=app.w,EX=app.ev("EX"),L={};
    [9].concat(ns).forEach(n=>PG.forEach((k,i)=>{if(k)W.effList(k,app.ev("SIEMPRE")).forEach(id=>{if(EX[id].load!=null)(L[id]=L[id]||[]).push({date:W.masDias(W.weekStart(n),i),k:k,sets:Array(W.dose(k,id,true).sets).fill({w:EX[id].load?10:0,reps:10})});});}));
    Object.values(L).forEach(l=>l.sort((a,b)=>a.date<b.date?-1:1));pon(app,Object.assign({rp_logs:L},D));app.w.irA("progress");app.w.renderProgress();};
  const lee=x=>limpio(x.textContent),filaMus=(app,m)=>app.$$("#musBloque .mrow.corta").find(r=>lee(r.querySelector(".mn"))===app.ev("MUSCNAME")[m]);

  escenario("La app no se contradice · completar antes que sumar (HU-103)",F.vacio,()=>{
    test("quien hace la mitad de su plan lee que lo complete, sin botón de sumar; quien lo hace entero, el botón de siempre",app=>{
      conPlan(app,[1,3]);const W=app.w,antes=app.foto(),n=W.plannedSets("delt_lateral");app.w.renderProgress();
      const d=W.puntoDebil(W.musculosHoy(W.loadLogs()),W.loadLogs());expect([d.goal>W.plannedSets(d.key),d.accion]).toEqual([true,false]);
      const n1=W.fmtC(Math.round(W.plannedSets(d.key)*10)/10);
      expect(lee(app.$("#debil .cmas"))).toBe("Tu programa ya pone "+n1+" series/semana. Completarlo es lo que más te acerca; sumar viene después.");
      expect(app.$("#debil button")).toBe(null);expect(app.progresoEntero().textContent).not.toMatch(/Sumar 1 serie/);app.progreso("resumen");
      app.$$("#musBloque .mrow.corta").forEach(r=>expect([/^Con tu plan completo (llegas|haces \d+(,\d)?)$/.test(lee(r.querySelector(".mplan"))),r.getAttribute("role")]).toEqual([true,null]));
      /* abajo, solo los que su plan no lleva: esos no se completan haciendolo */
      app.$$("#musTodos [data-mas]").forEach(b=>expect([b.dataset.mas,W.plannedSets(b.dataset.mas)]).toEqual([b.dataset.mas,0]));
      expect(app.foto()).toEqual(antes);
      conPlan(app,[1,2,3,4]);expect(W.plannedSets("delt_lateral")).toBe(n);
      expect(lee(app.$("#debil button"))).toMatch(/^Sumar 1 serie a /);expect(app.$$("#musBloque .mrow.corta[data-mas]").length).toBeGreaterThan(0);
      app.reiniciarMemoria();});

    test("el corte es el 80 % de las semanas completas; una de descarga no cuenta, y con menos de dos no se juzga",app=>{
      const no=(ns,mas,m)=>{conPlan(app,ns,mas);const W=app.w;return W.sinCompletar(W.loadLogs())(m||"delt_lateral",W.plannedSets(m||"delt_lateral"));};
      expect([no([1,2,3,4]),no([1,2,3]),no([2,4]),no([])]).toEqual([false,true,true,true]);
      const W=app.w,l=n=>W.weekStart(n),dl=n=>({rp_deload:{from:l(n),to:W.masDias(l(n),6)}});
      expect([no([1,3,4],dl(2)),no([1,3],dl(2))]).toEqual([false,true]);
      /* justo en el corte no: cuatro de cada cinco es hacerlo */
      conPlan(app,[1,2,3,4]);const f=W.sinCompletar(W.loadLogs()),h=W.seriesSemana(1,W.loadLogs()).pecho;expect([f("pecho",h/.8),f("pecho",h/.79)]).toEqual([false,true]);
      /* un musculo que el plan no lleva no se completa haciendolo */
      expect(f("aductores",0)).toBe(false);
      /* empezo la semana pasada: aun no se sabe */
      const L={elevaciones_laterales:[{date:l(1),k:E,sets:[{w:8,reps:12}]}]};pon(app,{rp_prefs:{goal:"masa"},rp_plan:PG,rp_logs:L});expect(W.sinCompletar(W.loadLogs())("delt_lateral",9)).toBe(false);
      app.reiniciarMemoria();});

    test("la molestia manda: donde duele se dice eso, y no que complete ni que sume",app=>{
      conPlan(app,[1,3]);const W=app.w,M=app.ev("MUSC"),d=W.puntoDebil(W.musculosHoy(W.loadLogs()),W.loadLogs()),id=W.effList(PG.find(k=>k&&W.effList(k).some(x=>(M[x]||{})[d.key]===1))).find(x=>M[x]&&M[x][d.key]===1);
      expect(lee(filaMus(app,d.key).querySelector(".mplan"))).toMatch(/^Con tu plan completo haces /);
      conPlan(app,[1,3],{rp_pain:{[id]:[F.fecha(2)]}});
      expect(lee(filaMus(app,d.key).querySelector(".mplan"))).toBe("Con molestia: no sumes aún");
      expect(W.porQueDebil(d,W.loadLogs())).toBe('<div class="cmas">Anotaste una molestia ahí: primero que mejore.</div>');app.reiniciarMemoria();});
  });

  escenario("La app no se contradice · «entrenos», y los que quedaron a medias (HU-103)",F.vacio,()=>{
    /* nueve de fuerza en 28 dias, ninguno llega al 60 %: ni uno cuenta para la semana */
    const NUEVE=[1,3,6,8,10,13,15,17,20],D=(goal,hechos,ks)=>({rp_prefs:{goal:goal,material:goal==="masa"?"gimnasio":"casa"},rp_plan:goal==="masa"?PG:["salud_fuerza_a",null,"salud_fuerza_b",null,"salud_equilibrio",null,null],
        rp_history:NUEVE.map((n,i)=>entreno((ks||(goal==="masa"?[E,T,P]:["salud_fuerza_a","salud_fuerza_b","salud_equilibrio"]))[i%3],n,hechos[i%hechos.length],9))}),
      fila=(app,id)=>{const f=app.bloqueProg(id).querySelector(".pgn").parentElement;return [lee(f.querySelector(".pgn small")),lee(f.querySelector(".pgv"))];};
    test("«0 de 12 entrenos» dice al lado cuántos quedaron a medias, y al abrirlo por qué; el mes y el historial, lo mismo",async app=>{
      for(const [g,s,v] of [["salud","Últimos 28 días · 9 a medias","0 de 12 entrenos"],["masa","28 días: 0 % de tu plan · 9 a medias","0 de 3 entrenos"]])await enJueves(app,()=>D(g,[3]),()=>{const antes=app.leer("rp_history");app.w.irA("progress");
        expect(fila(app,"pgConstancia")).toEqual([s,v]);
        const t=lee(app.bloqueProg("pgConstancia"));expect(t).toContain("Y 9 que quedaron a medias: están en el mapa y en tu progreso. Para la semana cuenta un entreno desde el 60 % de sus ejercicios o de sus series.");
        expect(t).toContain("9 entrenos de fuerza · 9 quedaron a medias");
        /* del 1 al 8 de octubre van tres; en septiembre, del 1 al 8, ninguno */
        expect(fila(app,"pgMes")).toEqual(["3 a medias","3 entrenos +3 que en septiembre"]);expect(lee(app.bloqueProg("pgMes"))).toContain("3 entrenos de fuerza, 3 a medias.");
        app.w.show("history");app.w.renderHistory();expect(lee(app.$("#histBody .calsum"))).toBe("Octubre: 3 entrenos de fuerza · 3 quedaron a medias");app.w.irA("progress");
        if(g==="salud"){const h=lee(app.bloqueProg("pgSemana"));expect(h).toContain("0 de 3 entrenos · 2 a medias");expect(h).toContain("Para la meta cuenta un entreno desde el 60 % de sus ejercicios o de sus series. Los minutos suman siempre.");}
        expect(app.leer("rp_history")).toEqual(antes);});app.reiniciarMemoria();});
    test("si hay postura, el mes dice cuántos fueron de fuerza: los que cuenta Constancia",async app=>{
      await enJueves(app,()=>{const d=D("salud",[9]);d.rp_history.unshift(entreno(M,1,5,5),entreno(M,2,5,5));return d;},()=>{app.w.irA("progress");
        expect(fila(app,"pgMes")).toEqual(["3 de fuerza","5 entrenos +5 que en septiembre"]);expect(fila(app,"pgConstancia")[1]).toBe("9 de 12 entrenos");});app.reiniciarMemoria();});
    /* HU-137: «7 de fuerza · −1 que en noviembre» se leia como que bajo la fuerza, y el −1 es de todos los entrenos */
    test("«−1 que en septiembre» va bajo el total, que es lo que compara, y no pegado a los de fuerza; la fila no crece",async app=>{
      const fr=app.frame.style,an=fr.width,al=fr.height;
      try{fr.width="390px";fr.height="844px";await enJueves(app,()=>{const d=D("salud",[9]);d.rp_history.unshift(entreno(M,1,5,5));[31,32,33,34,35].forEach(n=>d.rp_history.push(entreno(M,n,5,5)));return d;},()=>{app.w.irA("progress");
        /* de fuerza, tres mas; en total, uno menos */
        expect(fila(app,"pgMes")).toEqual(["3 de fuerza","4 entrenos −1 que en septiembre"]);const f=app.$("#pgMes>summary"),[v,c]=[f.querySelector(".pgv b"),f.querySelector(".pgv small")].map(e=>e.getBoundingClientRect());
        expect(c.top>=v.bottom-6&&Math.abs(c.right-f.querySelector(".pgv").getBoundingClientRect().right)<1).toBe(true);
        /* con una letra mas ancha (la de la CI) «Octubre hasta hoy» no cabe en un renglon: entonces, uno mas y no dos */
        const dos=f.querySelector(".pgn").getBoundingClientRect().height-f.querySelector(".pgn small").getBoundingClientRect().height>30;expect(f.getBoundingClientRect().height<=(dos?69:57)).toBe(true);});
      }finally{fr.width=an;fr.height=al;}app.reiniciarMemoria();});
    test("con todos enteros no se habla de medias; con uno, en singular",async app=>{
      await enJueves(app,()=>D("salud",[9]),()=>{app.w.irA("progress");expect(fila(app,"pgConstancia")).toEqual(["Últimos 28 días","9 de 12 entrenos"]);expect(app.progresoEntero().textContent).not.toMatch(/a medias|60 %/);});
      await enJueves(app,()=>D("salud",[9,9,9,9,9,9,9,9,3]),()=>{app.w.irA("progress");expect(fila(app,"pgConstancia")).toEqual(["Últimos 28 días · 1 a medias","8 de 12 entrenos"]);
      expect(lee(app.bloqueProg("pgConstancia"))).toContain("Y 1 que quedó a medias: está en el mapa y en tu progreso.");});app.reiniciarMemoria();});
    /* lo que se lee y lo que oye el lector, en todas las pantallas. Las del asistente, que
       sin clave no salen, las mira pruebas_asistente.js con «Adaptar el entreno de hoy» (HU-105) */
    ["dueno","madre","sinCerrar"].forEach(j=>test("una sola palabra: con los datos de «"+j+"» en ninguna pantalla se lee «sesión»",async app=>{
      const mal=[],mira=(donde,el)=>{const t=[el.textContent].concat([...el.querySelectorAll("[aria-label],[placeholder],[title]")].map(x=>["aria-label","placeholder","title"].map(a=>x.getAttribute(a)||"").join(" "))).join(" ").replace(/\s+/g," "),m=t.match(/.{0,30}(sesi[oó]n|entrenamiento sin cerrar).{0,20}/i);if(m)mal.push(donde+": "+m[0]);};
      await app.arrancar(F[j]);const w=app.w,K=j==="madre"?"salud_equilibrio":E;
      if(app.$("#finov").classList.contains("show")){mira("rescate",app.$("#finov"));w.pideDescartar();mira("descartar",app.$("#finov"));w.renderFinish();app.$("#finBody .btn").click();mira("fin del rescate",app.$("#guided"));}
      mira("inicio",app.$("#home"));w.show("history");w.renderHistory();mira("calendario",app.$("#history"));
      app.$$("#history .cday,#history [data-d]").slice(0,40).forEach(x=>{x.click();});mira("un día",app.$("#history"));
      w.irA("progress");mira("progreso",app.progresoEntero());
      Object.keys(app.ev("PROG_EXPLICA")).forEach(k=>mira(k,Object.assign(app.doc.createElement("p"),{textContent:app.ev("PROG_EXPLICA")[k]})));
      ["objetivo","material","datos","acerca","avisos","sonido"].forEach(t=>{try{app.ajuste(t);}catch(e){return;}mira("ajustes "+t,app.$("#settings"));});
      w.openRoutine(K);mira("rutina",app.$("#routine"));w.startRoutine();const n=app.ev("steps.length");
      for(let i=0;i<n;i++){app.ev("stepi="+i);w.renderStep();mira("guiado",app.$("#guided"));}
      Object.keys(app.leer("rp_logs")||{}).slice(0,12).forEach(id=>{const d=app.doc.createElement("div");d.innerHTML=w.fichaHTML(id,w.loadLogs());mira("ficha",d);});
      w.openFinish();mira("finalizar",app.$("#finov"));w.cierraHoja("finov");w.finish();mira("fin",app.$("#guided"));
      expect(mal.filter((x,i,l)=>l.indexOf(x)===i)).toEqual([]);app.reiniciarMemoria();}));
  });

  escenario("La app no se contradice · los récords, por ejercicio (HU-103)",F.vacio,()=>{
    /* sube 2,5 kg cada dos dias en tres ejercicios, y en otro no mejora: decenas de records, tres ejercicios */
    const PB="press_banca_db",EL="elevaciones_laterales",FO="fondos_paralelas",JA="jalon_pecho",sube=(k,w0,mas)=>[27,25,23,21,19,17,15,13,11,9,7,5,3,1].map((n,i)=>({date:F.fecha(n),k:k,sets:[{w:w0+mas*i,reps:10},{w:w0+mas*i,reps:mas?12:10}]})),
      D=()=>({rp_prefs:{goal:"masa",material:"gimnasio"},rp_logs:{[PB]:sube(E,20,2.5),[EL]:sube(E,5,2.5),[FO]:sube(E,0,2.5),[JA]:sube(T,40,0)}});
    test("Progreso dice cuántos ejercicios mejoraron, de los que hiciste, y de cada uno su récord de ahora",app=>{
      pon(app,D());const W=app.w;expect(W.prReales(30).length).toBeGreaterThan(30);app.w.irA("progress");app.bloqueProg("pgRecords");const antes=app.foto();W.renderProgress();
      const c=app.bloqueProg("pgRecords"),filas=[...c.querySelectorAll(".prrow")];
      expect(lee(c.querySelector(".ct"))).toBe("3 de 4 ejercicios con récord en 30 días");
      expect(filas.map(f=>f.dataset.ex).sort()).toEqual([EL,FO,PB].sort());
      /* la marca de ahora, no la primera del dia ni la de hace un mes */
      filas.forEach(f=>{expect(lee(f)).toContain("hace 1 día");expect(lee(f.querySelector(".prv"))).toMatch(/^\+2 reps a (52,5|37,5|32,5) kg$/);});
      expect(app.foto()).toEqual(antes);
      /* sin ninguno, el vacio de siempre */
      const s=D();delete s.rp_logs[PB];delete s.rp_logs[EL];delete s.rp_logs[FO];pon(app,s);app.w.irA("progress");expect(app.bloqueProg("pgRecords").textContent).toContain("Cuando superes tu mejor marca aparecerá aquí.");app.reiniciarMemoria();});
    test("el mes y la semana pasada cuentan igual: un ejercicio, un récord",async app=>{
      await enJueves(app,()=>Object.assign(D(),{rp_history:[entreno(E,2,9,9),entreno(E,8,9,9)]}),()=>{const W=app.w,ids=(a,b)=>new Set(W.prReales(70).filter(p=>p.date>=a&&p.date<=b).map(p=>p.id)).size,l=W.weekStart(1);
        const r=W.weekRecap(l);expect([r.records,r.dRecords]).toEqual([ids(l,W.masDias(l,6)),ids(l,W.masDias(l,6))-ids(W.weekStart(2),W.masDias(l,-1))]);expect(r.records).toBe(3);
        const m=app.doc.createElement("div");m.innerHTML=W.monthSummary(W.histRows(),W.loadLogs());
        expect(lee([...m.querySelectorAll(".mscell")].find(x=>/récord/.test(x.textContent)).querySelector("b"))).toBe("3");});app.reiniciarMemoria();});
    test("Progreso vacío: un solo botón para empezar en cada vista, en lo primero que se lee",app=>{
      ["masa","salud"].forEach(g=>["resumen","ejercicios"].forEach(v=>{pon(app,{rp_prefs:{goal:g,material:g==="masa"?"gimnasio":"casa"}});app.w.irA("progress");app.progreso(v);
        const b=app.$$("#progBody button").filter(x=>/openRoutine/.test(x.getAttribute("onclick")));
        expect([g,v,b.map(lee)]).toEqual([g,v,["Empezar la de hoy"]]);
        if(v==="resumen")expect(!!b[0].closest(".heroP")).toBe(true);}));app.reiniciarMemoria();});
  });

  escenario("La app no se contradice · al día siguiente, sin cerrar (HU-103)",F.vacio,()=>{
    const ayer=()=>F.fecha(1),aviso=app=>{const x=app.$("#finBody .semaviso");return x&&lee(x);},
      /* n principales de Empuje hechos ayer y nada cerrado */
      abierta=(app,n,mas)=>{const D=F.sinCerrar();pon(app,D);const l=app.w.routineBuckets(E).ent.map(x=>x.id).slice(0,n);
        D.rp_session.log={};l.forEach((id,i)=>{D.rp_session.log[id]=[{w:10,reps:10,t:D.rp_session.startedAt+6e4*i}];});pon(app,Object.assign(D,mas));app.w.resumeSessionCheck();return l;},
      MEDIAS="Se guarda como un entreno a medias: lo hecho queda en tu historial y en tu progreso, aunque no suma en la semana.";
    test("no pide registrar más, que ahí no se puede: dice cómo se guarda. Si ya cuenta, nada; y sin escribir",app=>{
      abierta(app,2);const antes=app.foto();app.w.renderFinish();
      expect(aviso(app)).toBe(MEDIAS);expect(app.texto("#finBody")).not.toMatch(/registra/i);expect(app.foto()).toEqual(antes);
      app.$("#finBody .btn").click();expect(app.w.aMedias(app.leer("rp_history")[0])).toBe(true);expect(app.w.gymSessionsByWeek()).toEqual({});
      const todos=app.w.routineBuckets(E).ent.length;abierta(app,todos);expect(aviso(app)).toBe(null);app.reiniciarMemoria();});
    test("cuenta con lo guardado a medias de ese día, no con lo de hoy",app=>{
      const base=(app,f,l)=>({id:"x",key:E,name:"Empuje",iso:f+"T12:00:00.000Z",date:f,exDone:l.length,exTotal:12,exBase:12,exBaseDone:l.length,ids:l});
      const l=abierta(app,2),b=app.w.routineBuckets(E),resto=b.ent.concat(b.se,b.fin.filter(x=>!x.calienta)).map(x=>x.id).filter(id=>l.indexOf(id)<0);
      abierta(app,2,{rp_history:[base(app,app.w.today(),resto)]});expect(aviso(app)).toBe(MEDIAS);
      abierta(app,2,{rp_history:[base(app,ayer(),resto.slice(0,5))]});expect(aviso(app)).toBe(null);app.reiniciarMemoria();});
    test("el de hoy, que sí se puede seguir, dice cuántos faltan, como siempre",app=>{
      const D=F.vacio();pon(app,D);app.w.openRoutine(E);app.w.startRoutine("press_banca_db");app.ev("curW=10");app.w.logSet();app.ev("clearTimer()");app.w.openFinish();
      expect(aviso(app)).toMatch(/^Para que cuente en tu semana, registra al menos \d+ ejercicios más$/);app.reiniciarMemoria();});
  });

  escenario("La app no se contradice · tu semana (HU-103)",F.vacio,()=>{
    const PLAN=[E,M,T,null,P,"rest","rest"],
      dias=app=>app.$$("#weekCard .day"),con=app=>dias(app).map((d,i)=>d.querySelector(".d .ic")?i:-1).filter(i=>i>=0),
      dice=(app,i)=>dias(app)[i].getAttribute("aria-label"),pone=(app,i)=>limpio(dias(app)[i].querySelector(".tx").textContent);
    test("lleva un visto cada día cumplido, también para quien no ve la pantalla; los que faltaron, nada, y mirar no escribe",app=>enJueves(app,F.dueno,()=>{
      app.w.renderHome();const antes=app.foto();app.w.renderHome();
      /* lunes Empuje entero; martes Movilidad; el Tiron del miercoles quedo en 7 de 17 */
      expect(app.texto("#stWeek")).toContain("1 de 3");expect(con(app)).toEqual([0,1]);
      expect([dice(app,0),dice(app,1),dice(app,2),dice(app,5)]).toEqual(["Lunes: Empuje, hecho. Cambiar","Martes: Movilidad, hecho. Cambiar","Miércoles: Tirón. Cambiar","Sábado: Descanso. Cambiar"]);
      const v=dias(app)[2];expect(limpio(v.querySelector(".d").textContent)).toBe("X");
      expect(css(app,v.querySelector(".tag")).color).toBe(css(app,dias(app)[4].querySelector(".tag")).color);
      expect(app.foto()).toEqual(antes);}));
    test("los vistos de fuerza son los de «N de M»: también lo hecho un día sin asignar, y dos ratos que juntos llegan",app=>enJueves(app,()=>{
        const l=app.w.routineBuckets(T).ent.map(x=>x.id);
        return {rp_prefs:{goal:"masa"},rp_plan:PLAN,rp_history:[
          entreno(E,0,6,6),                                                      /* jueves, sin asignar */
          entreno(T,1,4,8,{ids:l.slice(4,8)}),entreno(T,1,4,8,{ids:l.slice(0,4)}),  /* miercoles, en dos ratos */
          entreno(P,2,6,6),                                                      /* martes, que tocaba Movilidad */
          entreno(E,3,2,8)]};},()=>{                                             /* lunes, a medias */
      app.w.renderHome();expect(app.w.weekStats().hechas).toBe(3);expect(con(app)).toEqual([1,2,3]);
      /* el dia dice lo que se hizo, no lo que tocaba: «Movilidad» con un visto seria mentira */
      expect([1,2,3].map(i=>pone(app,i))).toEqual(["Pierna","Tirón","Empuje"]);expect(dice(app,3)).toBe("Jueves: Empuje, hecho. Cambiar");
      expect(app.leer("rp_plan")).toEqual(PLAN);
      /* y su hoja sigue diciendo lo que toca todos los martes */
      app.w.openPlan(1);expect(limpio(app.$("#planBody .planopt.sel").textContent)).toContain("Movilidad");app.w.closePlan();}));
    test("la postura solo lleva visto el día que tocaba: hacerla cada mañana no llena la semana de vistos",app=>enJueves(app,()=>({
        rp_prefs:{goal:"salud"},rp_plan:PLAN,rp_history:[0,1,2,3].map(n=>entreno(M,n,9,9))}),()=>{
      app.w.renderHome();expect(con(app)).toEqual([1]);}));
    test("fuerza y postura el mismo día: el visto es el de la fuerza, que es la que suma, en el orden que sea (HU-110)",async app=>{
      /* martes, que tocaba Movilidad: se hizo y ademas Empuje. Uno de antes en el historial es uno mas nuevo */
      for(const o of [[0,1],[1,0]])await enJueves(app,()=>({rp_plan:PLAN,rp_history:o.map(i=>entreno([M,E][i],2,8,8))}),()=>{
        app.w.renderHome();expect([app.w.weekStats().hechas,dice(app,1),con(app)]).toEqual([1,"Martes: Empuje, hecho. Cambiar",[1]]);});
      /* si la de fuerza quedo a medias no suma, y el visto sigue siendo el de la postura que tocaba */
      await enJueves(app,()=>({rp_plan:PLAN,rp_history:[entreno(E,2,2,8),entreno(M,2,8,8)]}),()=>{
        app.w.renderHome();expect([app.w.weekStats().hechas,dice(app,1)]).toEqual([0,"Martes: Movilidad, hecho. Cambiar"]);});
      /* dos de fuerza: la que tocaba */
      for(const o of [[0,1],[1,0]])await enJueves(app,()=>({rp_plan:PLAN,rp_history:o.map(i=>entreno([T,E][i],3,8,8))}),()=>{
        app.w.renderHome();expect(dice(app,0)).toBe("Lunes: Empuje, hecho. Cambiar");});});
    test("con letra grande cada rutina lleva su sigla, dos distintas no se confunden y nada se sale",app=>{
      const f=app.frame,ancho=(w,pct)=>{f.style.width=w+"px";app.doc.documentElement.style.setProperty("font-size",16*pct/100+"px","important");},mal=[];
      const ve=()=>app.$$("#weekCard .day").map(d=>[...d.querySelectorAll(".tag>*")].filter(x=>x.getClientRects().length).map(x=>x.classList.contains("ab")?x.innerText.trim():x.tagName.toLowerCase()).join("+"));
      pon(app,{rp_plan:["salud_fuerza_a",null,"salud_fuerza_b",E,"salud_equilibrio",P,"rest"],rp_history:[]});
      /* sin barra de desplazamiento, como en el telefono: aqui se lleva 15 px, y a 360 serian dos filas */
      const st=app.doc.createElement("style");st.textContent="*{scrollbar-width:none}";app.doc.head.appendChild(st);
      try{ancho(360,130);app.w.renderHome();expect(ve()).toEqual(["A","svg","B","Emp","Equ","Pie","svg"]);
        ancho(360,200);app.w.renderHome();expect(ve()).toEqual(["A","svg","B","Em","Eq","Pi","svg"]);
        /* a 320 px van en dos filas (HU-110) y la sigla cabe entera */
        ancho(320,200);app.w.renderHome();expect(ve()).toEqual(["A","svg","B","Emp","Equ","Pie","svg"]);
        ancho(390,100);app.w.renderHome();expect(app.$$("#weekCard .ab").filter(x=>x.getClientRects().length)).toEqual([]);
        const ks=Object.keys(app.ev("ROUTINES")),S=ks.map(k=>app.w.planSigla(k));expect(new Set(S).size).toBe(ks.length);
        /* todos con su visto, que tambien tiene que caber al lado de la letra del dia */
        for(const [w,pct] of [[320,130],[320,200],[360,130],[360,200],[390,130],[390,200],[320,100]]){ancho(w,pct);
          for(let i=0;i<ks.length;i+=7){app.w.jset("rp_plan",[0,1,2,3,4,5,6].map(j=>ks[(i+j)%ks.length]));app.w.renderWeek();
            app.$$("#weekCard .day").forEach(d=>{const l=d.querySelector(".d");if(!l.querySelector(".ic"))l.insertAdjacentHTML("beforeend",app.w.ic("check","xs"));const c=d.getBoundingClientRect();
              [l.querySelector(".ic"),d.querySelector(".ab")].filter(x=>x.getClientRects().length).forEach(x=>{const r=x.getBoundingClientRect();
                if(r.left<c.left-.5||r.right>c.right+.5||x.getClientRects().length>1)mal.push(w+" al "+pct+" %: "+(x.textContent||"visto")+" "+[c.left,r.left,r.right,c.right].map(Math.round));});});}}}
      finally{st.remove();f.style.width="400px";app.doc.documentElement.style.removeProperty("font-size");}
      expect(mal).toEqual([]);});
    test("las siglas de las rutinas propias: «Mi» no cuenta, y con varias palabras van sus iniciales",app=>{
      const R=app.ev("ROUTINES"),s=n=>{R.r_x={name:n,cls:"g",list:[],group:"Gimnasio"};try{return app.w.planSigla("r_x");}finally{delete R.r_x;}};
      expect(["Mi Empuje","Pecho y espalda","Pecho y brazos","Rutina 2","Mi","Tren superior"].map(s)).toEqual(["Emp","PE","PB","2","Mi","Sup"]);});
  });

  escenario("La app no se contradice · lo que no cuenta en la semana, se dice (HU-106)",F.vacio,()=>{
    const A="salud_fuerza_a",hoy=app=>limpio(app.$("#todayCard").textContent),boton=app=>app.$("#todayCard .today-go"),
      /* los que cuentan para el 60 %: los principales, sin calentar ni estirar */
      base=(app,k)=>{const b=app.w.routineBuckets(k);return b.ent.concat(b.se,b.fin.filter(x=>!x.calienta)).map(x=>x.id);},
      /* termina k con esos vistos, por el camino de siempre */
      termina=(app,k,ids)=>{app.w.openRoutine(k);ids.forEach(id=>app.w.markCheck(k,id,true));app.w.show("guided");app.w.finish();},
      inicio=app=>{app.w.show("home");app.w.renderHome();},
      planTodo=k=>({rp_prefs:{goal:k===A?"salud":"masa",material:k===A?"casa":"gimnasio"},rp_plan:Array(7).fill(k)});
    /* m: los que deja sin hacer; f: los que le faltan para contar. Con uno solo ya van, en Tiron, dieciseis de veinticinco series, y en casa diez de dieciseis, y cuenta (HU-121) */
    [[T,"el gimnasio",2,1],[A,"casa",2,2]].forEach(([k,d,m,f])=>test("en "+d+", terminar a medias no dice «Completaste»: dice que no suma, cuánto falta y sigue por lo pendiente; al completarlo, sí suma",app=>{
      pon(app,planTodo(k));const l=base(app,k),min=app.w.minimoSemana(l.length),n=app.ev("ROUTINES")[k].name,tot=app.w.effList(k).length;
      termina(app,k,l.slice(0,min-m));
      /* la pantalla de fin lo dice al lado de la cifra que no subio */
      expect(app.texto("#guided .donest")).toMatch(/^Esta semana: 0 de \d$/);expect(lee(app.$("#guided .done"))).toContain("A medias: no suma en la semana.");
      inicio(app);const antes=app.foto();app.w.renderHome();
      expect(hoy(app)).toContain("Hiciste "+(min-m)+" de "+tot+" ejercicios: no suma en la semana. Para que cuente, registra al menos "+f+" más.");
      expect([lee(app.$("#todayCard .kick")),lee(app.$("#todayCard .tt"))]).toEqual(["Guardado a medias",n]);
      expect(hoy(app)).not.toMatch(/Completaste|Listo por hoy|semanas? cumplida/);expect(app.w.weekStats().hechas).toBe(0);expect(app.foto()).toEqual(antes);
      /* el boton sigue por el primero que falta, no empieza de cero */
      expect(lee(boton(app))).toBe("Seguir entrenando");boton(app).click();
      expect([app.activa(),app.ev("curRoutine")]).toEqual(["guided",k]);expect(l.slice(0,min-m).indexOf(app.ev("steps[stepi].id"))).toBe(-1);
      const h=app.leer("rp_history")[0];termina(app,k,l.slice(min-m,min));
      expect(app.texto("#guided .donest")).toMatch(/^Esta semana: 1 de \d$/);expect(lee(app.$("#guided .done"))).not.toContain("no suma");
      inicio(app);expect([lee(app.$("#todayCard .tt")),lee(app.$("#todayCard .mt"))]).toEqual(["Listo por hoy","Completaste "+n]);expect(app.w.weekStats().hechas).toBe(1);
      /* lo de antes sigue tal cual: cuentan juntas, no se reescribe */
      expect(app.leer("rp_history")[1]).toEqual(h);app.reiniciarMemoria();}));

    test("la postura de después no tapa la de fuerza que no sumó; si otra de fuerza ya contó, se dice lo último que se hizo",app=>{
      const tt=()=>lee(app.$("#todayCard .tt"));
      pon(app,planTodo(T));const l=base(app,T);termina(app,T,l.slice(0,2));termina(app,M,app.w.effList(M));inicio(app);
      expect(tt()).toBe("Tirón");expect(hoy(app)).toContain("Hiciste 2 de ");expect(hoy(app)).toContain("no suma en la semana");
      pon(app,planTodo(T));termina(app,E,app.w.effList(E));inicio(app);expect(hoy(app)).toContain("Completaste Empuje");
      termina(app,T,l.slice(0,2));inicio(app);expect(tt()).toBe("Tirón");expect(app.w.weekStats().hechas).toBe(1);
      termina(app,M,app.w.effList(M));inicio(app);expect(hoy(app)).toContain("Completaste Postura — Movilidad");app.reiniciarMemoria();});

    test("la postura a medias tampoco se da por completa, y de la semana no se habla, que cuenta la fuerza; en dos ratos, completa",app=>{
      pon(app,planTodo(M));const l=base(app,M);termina(app,M,l.slice(0,1));expect(lee(app.$("#guided .done"))).not.toContain("no suma");inicio(app);
      expect(lee(app.$("#todayCard .kick"))).toBe("Guardado a medias");expect(lee(app.$("#todayCard .mt"))).toMatch(/^Hiciste 1 de \d+ ejercicios\.$/);expect(hoy(app)).not.toContain("Completaste");
      termina(app,M,l.slice(1));inicio(app);expect(lee(app.$("#todayCard .mt"))).toBe("Completaste Postura — Movilidad");
      /* dos mitades, ninguna entera por si sola: juntas, si */
      pon(app,planTodo(M));const h=Math.ceil(l.length/2);termina(app,M,l.slice(0,h));inicio(app);expect(lee(app.$("#todayCard .kick"))).toBe("Guardado a medias");
      termina(app,M,l.slice(h));expect(app.w.histRows().map(r=>!!r.media)).toEqual([true,true]);inicio(app);expect(lee(app.$("#todayCard .mt"))).toBe("Completaste Postura — Movilidad");app.reiniciarMemoria();});

    test("lo añadido a mano cuenta entero, como siempre; con cero semanas cumplidas no se dice, y con alguna sí",async app=>{
      const mano=(k,n)=>{const d=F.momento(n,12,0),q=F.ds(d).split("-");return {key:k,name:k,iso:d.toISOString(),date:q[2]+"/"+q[1]+"/"+q[0],time:"",manual:true,mid:n+1};};
      pon(app,Object.assign(planTodo(T),{rp_history:[mano(T,0)]}));inicio(app);
      expect([lee(app.$("#todayCard .tt")),lee(app.$("#todayCard .mt"))]).toEqual(["Listo por hoy","Completaste "+T]);
      /* en «Tu semana» y en Progreso la cifra se queda: ahi se explica */
      expect(app.texto("#stCount")).toBe("0");
      await enJueves(app,()=>({rp_prefs:{goal:"masa"},rp_plan:PG,rp_history:[mano(T,0),mano(P,8),mano(T,9),mano(E,10)]}),()=>{inicio(app);
        expect(lee(app.$("#todayCard .mt"))).toBe("Completaste "+T+" · 1 semana cumplida · mejor 1");});app.reiniciarMemoria();});

    test("con la letra al doble en 320 px la tarjeta cabe, y sus botones se dejan tocar",app=>{
      const f=app.frame;pon(app,planTodo(A));termina(app,A,base(app,A).slice(0,2));
      try{for(const [w,pct] of [[320,100],[320,200],[360,130]]){f.style.width=w+"px";app.doc.documentElement.style.setProperty("font-size",16*pct/100+"px","important");inicio(app);
        const c=app.$("#todayCard .today").getBoundingClientRect();expect([w,pct,app.doc.documentElement.scrollWidth<=w]).toEqual([w,pct,true]);
        app.$$("#todayCard .today *").filter(x=>x.getClientRects().length).forEach(x=>{const r=x.getBoundingClientRect();expect([w,pct,x.tagName,r.left>=c.left-.5&&r.right<=c.right+.5]).toEqual([w,pct,x.tagName,true]);});
        app.$$("#todayCard button").forEach(b=>expect(b.getBoundingClientRect().height>=44).toBe(true));}}
      finally{f.style.width="400px";app.doc.documentElement.style.removeProperty("font-size");app.reiniciarMemoria();}});
  });


  escenario("La app no se contradice · contar como completo lo que quedó a medias (HU-110)",F.vacio,()=>{
    const cal=(app,n)=>{app.w.show("history");app.w.calPick(app.w.dOffset(n));app.calma();},boton=app=>app.$("#calDay .comp"),fila=app=>[...app.$$("#calDay .mrow")].map(m=>limpio(m.textContent)),
      crudo=app=>app.w.localStorage.getItem("rp_history"),base=(l,mas)=>Object.assign({rp_prefs:{goal:"masa",material:"gimnasio"},rp_plan:PG,rp_history:l},mas),
      /* esta semana Empuje entero y Tiron a medias; la pasada, lo mismo y Pierna: con ese Tiron, cumplida */
      dos=(a,b)=>base([entreno(T,1,7,a),entreno(E,3,8,8),entreno(P,6,9,9),entreno(T,8,7,b),entreno(E,10,8,8)]),
      /* todo lo que sale de contar entrenos */
      mira=app=>{const W=app.w;W.show("home");W.renderHome();const r=[W.weekStats(),W.gymSessionsByWeek(),W.adherence(),W.resolveNext("gym"),lee(app.$("#todayCard")),lee(app.$("#stWeek")),app.$("#weekCard").innerHTML,W.entVerSemana(),W.entDiaTxt(W.dOffset(1),W.histIndex()[W.dOffset(1)][0])];
        cal(app,1);return JSON.stringify(r.concat(lee(app.$("#histBody .calsum"))));};
    test("con un toque en el Calendario, y desde ahí vale igual que uno completo: semana, racha, constancia, rotación y entrenador",async app=>{
      await app.w.entCarga();await enJueves(app,()=>dos(7,7),()=>{const bien=mira(app),h=app.w.weekStats();expect([h.hechas,h.racha]).toEqual([2,1]);
        pon(app,Pruebas.conReloj(ZONA,JUEVES,()=>dos(17,17)));const mal=mira(app),w=app.w.weekStats(),antes=app.leer("rp_history");expect([w.hechas,w.racha]).toEqual([1,0]);expect(mal===bien).toBe(false);expect(mal).toContain("a medias");
        cal(app,1);expect(fila(app)).toEqual(["A medias: no suma en la semanaContarlo como completoBorrar entreno"]);boton(app).click();
        expect(app.texto("#toast .tmsg")).toBe("Cuenta como completo");expect(app.w.weekStats().hechas).toBe(2);expect(fila(app)).toEqual(["Contado como completoVolver a mediasBorrar entreno"]);
        expect(app.doc.activeElement===boton(app)).toBe(true);
        cal(app,8);boton(app).click();expect(mira(app)).toBe(bien);
        /* lo hecho no se toca: solo se apunta lo que dijo */
        expect(app.leer("rp_history")).toEqual(antes.map(x=>x.key===T?Object.assign({},x,{completa:true,eraParte:false}):x));});
      app.reiniciarMemoria();});
    test("contado como completo y luego terminado de verdad: ya no se ofrece «Volver a medias», que no quitaría nada",async app=>{
      await enJueves(app,()=>dos(17,17),()=>{cal(app,1);boton(app).click();const h=app.leer("rp_history"),x=h.find(e=>e.eraParte===false);expect(!!x).toBe(true);
        x.exDone=x.exTotal;if(x.exBase)x.exBaseDone=x.exBase;app.w.jset("rp_history",h);cal(app,1);expect([app.w.weekStats().hechas,!!boton(app)]).toEqual([2,false]);});
      app.reiniciarMemoria();});
    test("se deshace en el aviso y también después, y un toque doble no lo pone y lo quita",async app=>{
      await enJueves(app,()=>dos(17,17),()=>{const antes=crudo(app);cal(app,1);boton(app).click();boton(app).click();expect([app.leer("rp_history")[0].completa,app.w.weekStats().hechas]).toEqual([true,2]);
        app.calma();app.$("#toast .tact").click();expect([crudo(app),app.w.weekStats().hechas,limpio(boton(app).textContent)]).toEqual([antes,1,"Contarlo como completo"]);expect(app.doc.activeElement===boton(app)).toBe(true);
        app.calma();boton(app).click();app.w.show("home");cal(app,1);boton(app).click();expect([crudo(app),app.w.weekStats().hechas,app.texto("#toast .tmsg")]).toEqual([antes,1,"Vuelve a estar a medias"]);
        app.calma();app.$("#toast .tact").click();expect(app.w.weekStats().hechas).toBe(2);});
      /* lo que se dijo al entrenador, igual: «hice Tiron» con pocos ejercicios, o «solo una parte» sin detallar */
      await enJueves(app,()=>base([entreno(T,1,3,17,{completa:true}),{key:P,name:P,iso:F.momento(2,12,0).toISOString(),date:F.ds(F.momento(2,12,0)).split("-").reverse().join("/"),time:"",manual:true,mid:7,completa:false}]),()=>{
        cal(app,1);expect(fila(app)).toEqual(["Contado como completoVolver a mediasBorrar entreno"]);boton(app).click();expect(app.w.weekStats().hechas).toBe(0);
        cal(app,2);const antes=crudo(app);expect(limpio(app.$("#calDay .mtag").textContent)).toBe("Añadida a mano · A medias: no suma en la semana");boton(app).click();expect([app.w.weekStats().hechas,limpio(boton(app).textContent)]).toEqual([1,"Volver a medias"]);
        app.calma();app.$("#toast .tact").click();expect(crudo(app)).toBe(antes);
        /* y pasado el aviso, con «Volver a medias»: queda como lo dijo, letra por letra */
        app.calma();boton(app).click();app.w.show("home");cal(app,2);app.calma();boton(app).click();expect([crudo(app),app.w.weekStats().hechas]).toEqual([antes,0]);});
      /* «solo una parte», pero con casi todo detallado: contarlo y volver es ida y vuelta */
      await enJueves(app,()=>base([entreno(T,1,15,17,{completa:false})]),()=>{cal(app,1);const antes=crudo(app);boton(app).click();app.calma();expect([app.w.weekStats().hechas,limpio(boton(app).textContent)]).toEqual([1,"Volver a medias"]);
        boton(app).click();expect([crudo(app),app.w.weekStats().hechas]).toEqual([antes,0]);});
      app.reiniciarMemoria();});
    test("solo sale donde cambia algo: ni en lo completo, ni en la postura, ni en dos ratos que juntos ya suman; mirar no escribe",async app=>{
      const l=app.w.effList(T),q=(a,b)=>({exTotal:l.length,ids:l.slice(a,b)}),mano=(k,n)=>({key:k,name:k,iso:F.momento(n,12,0).toISOString(),date:F.ds(F.momento(n,12,0)).split("-").reverse().join("/"),time:"",manual:true,mid:n+1});
      await enJueves(app,()=>base([entreno(T,0,3,17),entreno(T,0,4,17),entreno(E,1,8,8),entreno(M,2,1,8),entreno(T,3,8,17,q(8,l.length)),entreno(T,3,8,17,q(0,8)),mano(P,4)]),()=>{
        const antes=app.foto(),n=[0,1,2,3,4].map(d=>{cal(app,d);return app.$$("#calDay .comp").length;});
        expect(app.w.histRows().filter(r=>r.date===app.w.dOffset(3)).map(r=>r.media)).toEqual([false,false]);expect(n).toEqual([2,0,0,0,0]);expect(app.foto()).toEqual(antes);
        /* dos a medias que ni juntas llegan: contar una es un entreno, no dos */
        const c=app.w.weekStats().hechas;cal(app,0);boton(app).click();expect(app.w.weekStats().hechas).toBe(c+1);expect(app.$$("#calDay .comp").map(b=>limpio(b.textContent))).toEqual(["Volver a medias","Contarlo como completo"]);});
      app.reiniciarMemoria();});
    test("caben a 320 px, también con la letra al doble, y se dejan tocar sin pisarse",async app=>{
      const f=app.frame,mal=[];
      try{await enJueves(app,()=>dos(17,17),()=>{for(const [w,pct] of [[320,100],[320,130],[320,200],[390,100],[390,200]])for(const n of [1,8]){f.style.width=w+"px";app.doc.documentElement.style.setProperty("font-size",16*pct/100+"px","important");
          cal(app,n);if(n===8){boton(app).click();app.calma();}
          const q=[w,pct,n].join("/"),c=app.$("#calDay .dayblock").getBoundingClientRect(),z=app.$$("#calDay .mrow button").map(b=>b.getBoundingClientRect());
          if(app.doc.documentElement.scrollWidth>w)mal.push(q+" se sale");
          app.$$("#calDay .mrow>*").forEach(x=>{const r=x.getBoundingClientRect();if(r.left<c.left||r.right>c.right+.5||r.bottom>c.bottom+.5||x.scrollWidth>x.clientWidth+1)mal.push(q+" "+limpio(x.textContent));});
          z.forEach(r=>{if(r.width<44||r.height<44)mal.push(q+" mide "+r.width+"x"+r.height);});
          if(z[0].right>z[1].left+.5&&z[0].bottom>z[1].top+.5)mal.push(q+" se pisan");}});}
      finally{f.style.width="400px";app.doc.documentElement.style.removeProperty("font-size");app.reiniciarMemoria();}
      expect(mal).toEqual([]);});
  });
  escenario("La app no se contradice · un entreno también cuenta por el trabajo hecho (HU-121)",Fixtures.largo(F.vacio),()=>{
    const A="salud_fuerza_a",ENT=[E,T,P,A,"salud_fuerza_b","salud_equilibrio"],boton=app=>app.$("#todayCard .today-go"),hoy=app=>limpio(app.$("#todayCard").textContent),
      filas=(app,k)=>{const b=app.w.routineBuckets(k);return b.ent.concat(b.se,b.fin).filter(x=>!x.calienta).map(x=>x.id);},
      suma=(app,l)=>l.reduce((n,id)=>n+app.w.doseHoy(app.ev("curRoutine"),id).sets,0),
      /* termina k por el camino de siempre: con las series que le tocan a cada uno, o un visto donde no se apuntan. n: {id: series} */
      termina=(app,k,ids,n)=>{const W=app.w,EX=app.ev("EX");W.openRoutine(k);W.show("guided");W.joinSessionLog(k,null);
        ids.forEach((id,i)=>{const s=(n||{})[id]||W.doseHoy(k,id).sets;if(EX[id].load==null)W.markCheck(k,id,true);else for(let j=0;j<s;j++)W.apuntaSerie(id,EX[id].load?20:0,10,null,null,null);});W.finish();},
      inicio=app=>{app.w.show("home");app.w.renderHome();},
      cal=(app,n)=>{app.w.show("history");app.w.calPick(app.w.dOffset(n));app.calma();},
      gim=()=>({rp_prefs:{goal:"masa",material:"gimnasio"},rp_plan:Array(7).fill("next:gym")}),casa=()=>({rp_prefs:{goal:"salud",material:"casa"},rp_plan:Array(7).fill(A)}),
      /* la rutina de la persona de gimnasio: doce principales, 37 series, 83 min */
      doce=()=>{const D=F.dueno();return Object.assign(gim(),{rp_custom:D.rp_custom,rp_extras:D.rp_extras});};

    test("siete de doce ejercicios, 24 series: es un entreno de una hora, y lo dicen igual la pantalla de fin, Inicio, el Calendario, la rotación, Constancia y el entrenador",async app=>{
      await app.w.entCarga();pon(app,doce());const W=app.w;W.openRoutine(T);const l=filas(app,T);expect([l.length,suma(app,l),suma(app,l.slice(0,7)),W.minimoSemana(12)]).toEqual([12,37,24,8]);
      termina(app,T,l.slice(0,7));expect(app.texto("#guided .donest")).toBe("Esta semana: 1 de 7");expect(lee(app.$("#guided .done"))).not.toContain("no suma");
      inicio(app);expect(hoy(app)).toContain("Completaste Tirón");expect(W.weekStats().hechas).toBe(1);expect(W.histRows().map(r=>[r.media,r.cuenta])).toEqual([[false,1]]);
      cal(app,0);expect(lee(app.$("#calDay"))).not.toContain("medias");expect(app.$("#calDay .comp")).toBe(null);expect(lee(app.$("#histBody .calsum"))).not.toContain("medias");
      expect([W.resolveNext("gym",W.masDias(W.today(),1)),W.adherence().done]).toEqual([P,1]);
      expect(W.entVerSemana()).not.toContain("a medias");expect(W.entDiaTxt(W.today(),W.histIndex()[W.today()][0])).not.toContain("a medias");
      /* lo que se hizo se guarda tal cual, con las series que tocaban */
      const e=app.leer("rp_history")[0];expect([e.exBase,e.exBaseDone,e.sets,e.serBase,e.serBaseDone,"completa" in e]).toEqual([12,7,24,37,24,false]);app.reiniciarMemoria();});

    test("con una serie menos de las que bastan sigue a medias, y dice lo que falta por el camino más corto",app=>{
      /* 22 bastan aunque la rutina tenga mas; en las de serie, el 60 % de las suyas */
      for(const [D,n] of [[doce,22],[gim,20]]){pon(app,D());const W=app.w;W.openRoutine(T);const l=filas(app,T),q=[];let s=0;
        /* pocos ejercicios con muchas series: lo que falta son series, no ejercicios */
        l.slice(0,4).forEach((id,i)=>{const v=i<3?6:n-1-s;q.push([id,v]);s+=v;});
        termina(app,T,q.map(x=>x[0]),Object.fromEntries(q));expect([n,W.weekStats().hechas]).toEqual([n,0]);expect(lee(app.$("#guided .done"))).toContain("A medias: no suma en la semana.");
        inicio(app);expect(hoy(app)).toContain("ejercicios: no suma en la semana. Para que cuente, registra al menos 1 serie más.");
        /* y una mas, el mismo dia, la completa: los dos ratos cuentan juntos y son uno */
        boton(app).click();W.apuntaSerie(l[0],20,10,null,null,null);W.openFinish();expect(app.$("#finBody .semaviso")).toBe(null);W.finish();
        expect([n,W.weekStats().hechas,W.histRows().map(r=>r.media)]).toEqual([n,1,[false,false]]);cal(app,0);expect(app.$$("#calDay .comp").length).toBe(0);}
      app.reiniciarMemoria();});

    test("antes de guardar pide lo mismo que contará: ejercicios si es lo más corto, series si lo son ellas",app=>{
      const aviso=()=>{app.w.openFinish();const x=app.$("#finBody .semaviso");return x&&lee(x);},va=n=>{pon(app,doce());app.w.openRoutine(T);app.w.joinSessionLog(T,null);const l=filas(app,T);n.forEach((v,i)=>{for(let j=0;j<v;j++)app.w.apuntaSerie(l[i],20,10,null,null,null);});return aviso();},
        P0="Para que cuente en tu semana, registra al menos ";
      expect(va([4,5])).toBe(P0+"5 ejercicios más");expect(va([4,5,3,3,3])).toBe(P0+"2 ejercicios más");expect(va([5,5,4,3,3])).toBe(P0+"2 series más");expect(va([5,5,4,4,3])).toBe(P0+"1 serie más");expect(va([5,5,4,4,4])).toBe(null);
      app.reiniciarMemoria();});

    /* pedia los del 60 % de los ejercicios aunque con menos ya llegaran las series: tres cuando bastaban dos */
    test("lo que pide es lo justo: con esos, los que menos series llevan, ya cuenta; con uno menos, no (v59)",app=>{
      let v=0;for(const [k,D] of [[T,doce],[T,gim],[P,gim],[A,casa]])for(let n=1;n<8;n++){
        const abre=()=>{pon(app,D());app.w.openRoutine(k);const l=filas(app,k);l.slice(0,n).forEach(id=>app.w.markCheck(k,id,true));app.w.openFinish();return l;},
          l=abre(),x=app.$("#finBody .semaviso"),m=x&&/al menos (\d+) ejercicios? más/.exec(lee(x));if(!m)continue;v++;
        const q=l.slice(n).sort((a,b)=>suma(app,[a])-suma(app,[b])),con=j=>{abre();q.slice(0,j).forEach(id=>app.w.markCheck(k,id,true));app.w.openFinish();return !app.$("#finBody .semaviso");};
        expect([k,n,+m[1],con(+m[1]),con(+m[1]-1)]).toEqual([k,n,+m[1],true,false]);}
      expect(v).toBeGreaterThan(12);app.reiniciarMemoria();});

    test("en casa también: los cinco primeros de Fuerza A son diez de sus dieciséis series; con cuatro, no. Lo marcado sin cifras vale las suyas",app=>{
      pon(app,casa());app.w.openRoutine(A);const l=filas(app,A);expect([l.length,suma(app,l),suma(app,l.slice(0,5)),app.w.minimoSemana(l.length)]).toEqual([9,16,10,6]);
      termina(app,A,l.slice(0,4));expect(app.w.weekStats().hechas).toBe(0);inicio(app);expect(hoy(app)).toContain("no suma en la semana");
      pon(app,casa());termina(app,A,l.slice(0,5));expect(app.w.weekStats().hechas).toBe(1);
      /* marcados desde la lista, sin ninguna serie: igual */
      pon(app,casa());app.w.openRoutine(A);l.slice(0,5).forEach(id=>app.w.markCheck(A,id,true));app.w.show("guided");app.w.finish();expect([app.leer("rp_history")[0].sets,app.w.weekStats().hechas]).toEqual([0,1]);
      app.reiniciarMemoria();});

    test("la medida es la de ese día: la versión corta y lo adaptado, con sus series; el calentamiento no suma",app=>{
      pon(app,gim());const W=app.w,corta=(n,mas)=>{pon(app,gim());W.openRoutine(T);if(n)W.ponRecorte(T,n);if(mas)mas();return filas(app,T);};
      let l=corta(45);const tot=suma(app,l),h=suma(app,l.slice(0,4));expect([l.length,W.minimoSemana(l.length),h>=W.minimoSemana(tot),h<20]).toEqual([6,4,true,true]);
      const cierra=ids=>{ids.forEach(id=>{const s=W.doseHoy(T,id).sets;for(let j=0;j<s;j++)W.apuntaSerie(id,20,10,null,null,null);});W.show("guided");W.finish();return W.weekStats().hechas;};
      expect(cierra(l.slice(0,4))).toBe(1);
      /* las mismas, sin haberla recortado, no llegan */
      const n=Object.fromEntries(l.slice(0,4).map(id=>[id,0]));l.slice(0,4).forEach(id=>{n[id]=corta(45)&&W.doseHoy(T,id).sets;});pon(app,gim());termina(app,T,l.slice(0,4),n);expect(W.weekStats().hechas).toBe(0);
      /* trece del trabajo y muchas de calentar no son un entreno */
      pon(app,gim());termina(app,T,l.slice(0,3).concat("colgado_escapular","vuelos_posteriores_ligeros"),{colgado_escapular:6,vuelos_posteriores_ligeros:6});
      expect([app.leer("rp_history")[0].sets>=22,W.weekStats().hechas]).toEqual([true,0]);app.reiniciarMemoria();});

    test("«solo una parte» se respeta siempre, tenga las series que tenga; y lo contado a mano que ya sumaba solo no ofrece volver atrás",async app=>{
      const s=(n,x)=>entreno(T,n,7,12,Object.assign({sets:24,ids:["a","b"]},x));
      await enJueves(app,()=>({rp_prefs:{goal:"masa",material:"gimnasio"},rp_plan:PG,rp_history:[s(0,{completa:false}),s(1,{completa:true}),s(2,{serBase:37,serBaseDone:24,completa:true}),s(3,{sets:12})]}),()=>{
        const h=[0,1,2,3].map(n=>app.w.histRows()[n]).map(r=>[r.media,r.cuenta]);expect(h).toEqual([[true,0],[false,1],[false,1],[true,0]]);expect(app.w.weekStats().hechas).toBe(2);
        const b=[0,1,2,3].map(n=>{cal(app,n);const x=app.$("#calDay .comp");return x&&limpio(x.textContent);});expect(b).toEqual(["Contarlo como completo",null,null,"Contarlo como completo"]);});
      /* en dos ratos: lo que dijo que era una parte no suma series, y el otro cuenta por las suyas */
      for(const [a,b,n] of [[{completa:false,sets:20},{sets:4},0],[{completa:false,sets:4},{sets:22},1],[{sets:12},{sets:10},1],[{sets:12},{sets:9},0]])
        await enJueves(app,()=>({rp_plan:PG,rp_history:[entreno(T,1,2,12,b),entreno(T,1,2,12,a)]}),()=>{expect([a,b,app.w.weekStats().hechas,app.w.gymSessionsByWeek()]).toEqual([a,b,n,n?{"2026-10-05":1}:{}]);});
      app.reiniciarMemoria();});

    test("lo guardado antes se lee con la misma vara y sin escribir nada: 22 series ya eran un entreno, y la racha solo puede subir",async app=>{
      const h=n=>()=>({rp_prefs:{goal:"masa",material:"gimnasio"},rp_plan:PG,rp_weekgoal:{"2026-09-28":3},rp_history:[entreno(E,3,8,8),entreno(P,6,9,9),entreno(T,8,7,12,{sets:n}),entreno(E,10,8,8)]});
      await enJueves(app,h(21),()=>{expect(app.w.weekStats().racha).toBe(0);});
      await enJueves(app,h(22),()=>{const antes=app.foto();expect(app.w.weekStats().racha).toBe(1);inicio(app);cal(app,8);app.w.irA("progress");expect(app.leer("rp_history")).toEqual(antes.rp_history?JSON.parse(antes.rp_history):h(22)().rp_history);});
      app.reiniciarMemoria();});

    test("corregir las series con el entrenador vuelve a hacer la cuenta, y lo que él guarda cuenta igual que lo terminado aquí",async app=>{
      await app.w.entCarga();pon(app,doce());const W=app.w;W.openRoutine(T);const l=filas(app,T),ay=W.dOffset(1),ej=(id,n)=>({ejercicio_id:id,series:Array.from({length:n},()=>({peso_kg:20,reps:10,podia_mas:null}))}),
        TT=app.ev("ENT_TIPOS"),reg={tipo:"registrar_sesion",dia:ay,rutina:T,ejercicios:l.slice(0,7).map(id=>ej(id,W.dose(T,id).sets)),hora:null,minutos:55,otra_vez:false,completa:null},cs=[reg],vs=[{}];
      /* antes de aplicar ya dice que suma */
      const sem=W.entSemana(cs,vs);expect([vs[0].el,sem.no]).toEqual([true,[]]);expect(TT.registrar_sesion.h(reg)).toBe(true);expect([app.leer("rp_history")[0].serBase,app.leer("rp_history")[0].serBaseDone,W.histRows()[0].cuenta]).toEqual([37,24,1]);
      const fix=n=>TT.corregir_series.h({tipo:"corregir_series",dia:ay,rutina:T,ejercicio_id:l[1],series:ej(l[1],n).series,hora:null});
      expect(fix(2)).toBe(true);expect([app.leer("rp_history")[0].serBase,app.leer("rp_history")[0].serBaseDone,W.histRows()[0].cuenta]).toEqual([37,21,0]);
      expect(fix(3)).toBe(true);expect(W.histRows()[0].cuenta).toBe(1);app.reiniciarMemoria();});

    test("nada que ya contaba deja de contar, y donde no hay nada a medias todo es idéntico: 400 historiales al azar contra la regla de antes",app=>{
      /* mulberry32 y la regla de la v58, tal cual era */
      let z=121;const r=()=>{z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;},ent=n=>Math.floor(r()*n),W=app.w,
        medias=x=>typeof x.completa==="boolean"?!x.completa:x.exBaseDone<Math.ceil(x.exBase*6/10),
        antes=h=>{const m={},g={};h.forEach(x=>{if(!medias(x)){const k=W.wkKey(new Date(x.iso));m[k]=(m[k]||0)+1;}else (g[x.key+"|"+x.date]=g[x.key+"|"+x.date]||[]).push(x);});
          Object.values(g).forEach(l=>{const ids=new Set([].concat(...l.map(x=>x.ids)));if(l.length===1&&l[0].completa===false)return;const b=W.cuentaBase(l[0].key,[...ids],W.ds(new Date(l[0].iso)));
            if(b.exBaseDone>=Math.ceil(b.exBase*6/10)){const k=W.wkKey(new Date(l[0].iso));m[k]=(m[k]||0)+1;}});return m;};
      pon(app,gim());const L=Object.fromEntries(ENT.map(k=>[k,filas(app,k)]));let iguales=0,suben=0;
      for(let v=0;v<400;v++){const h=[],enteros=v%4===0;for(let n=0;n<30;n++){if(r()<.45)continue;for(let c=r()<.15?2:1;c--;){const k=ENT[ent(6)],b=L[k].length,q=enteros?b:1+ent(b),ids=L[k].slice().sort(()=>r()-.5).slice(0,q);
          h.push(entreno(k,n,q,b,Object.assign({ids:ids,sets:q*(1+ent(5))},r()<.1?{completa:r()<.5}:{},r()<.3?{serBase:b*3,serBaseDone:q*3}:{})));}}
        if(enteros)h.forEach(x=>{delete x.completa;});
        app.w.jset("rp_history",h);const a=antes(h),d=W.gymSessionsByWeek(),s=W.weekStats();
        Object.keys(a).forEach(k=>{if(d[k]<a[k])throw new Error("historial "+v+": "+k+" pasa de "+a[k]+" a "+d[k]);});
        if(enteros){expect(d).toEqual(a);iguales++;}if(JSON.stringify(a)!==JSON.stringify(d))suben++;expect(s.racha>=0).toBe(true);
        expect(W.histRows().reduce((n,x)=>n+x.cuenta,0)).toBe(Object.values(d).reduce((n,x)=>n+x,0));}
      expect(iguales).toBe(100);expect(suben).toBeGreaterThan(20);app.reiniciarMemoria();});
  });
  /* apuntado a mano, un entreno se quedaba en «Sin series anotadas ese día»: con clave se le contaba al entrenador, y sin ella no habia salida */
  escenario("Calendario · añadir las series a mano (HU-121)",Fixtures.largo(F.dueno),()=>{
    const N=3,D=F.fecha(N),K="gym_pierna",A="salud_fuerza_a",CLAVES=["rp_history","rp_logs","rp_streak","rp_checks","rp_logged","rp_session","rp_weekgoal"],
      foto=app=>CLAVES.map(k=>localStorage.getItem(k)),txt=e=>limpio(e?e.textContent:""),
      boton=app=>app.$$("#histBody button").find(b=>txt(b)==="Añadir series"),
      /* el dia D sin nada de k y la sesion marcada a mano, que es como lo deja «Registrar rutina» */
      siembra=async(app,k,de,mas)=>{app.reiniciarMemoria();const d=Object.assign((de||F.dueno)(),{rp_session:null,rp_checks:{}},mas);delete d.rp_session;d.rp_history=(d.rp_history||[]).filter(x=>x.date!==D.split("-").reverse().join("/"));
        Object.keys(d.rp_logs||{}).forEach(id=>{d.rp_logs[id]=d.rp_logs[id].filter(r=>r.date!==D);});app.sembrar(d);app.w.mergeCustom();
        app.w.show("history");app.w.calPick(D);app.w.openCalLog();app.w.calLogPick(k||K);await app.hasta(()=>!app.$("#planov").classList.contains("show"),3000,"que cierre");await app.espera(60);app.calma();},
      abre=async app=>{app.w.renderHistory();const b=boton(app);expect(!!b).toBe(true);b.click();await app.hasta(()=>app.$("#manoGo"),5000,"la hoja");},
      lista=app=>app.$$("#planBody .mano"),de=(app,id)=>app.$('#planBody .mano[data-id="'+id+'"]'),
      dice=(app,id)=>txt(de(app,id).querySelector(".optsub")),
      despliega=async(app,id)=>{const e=de(app,id);e.querySelector("summary").click();await app.hasta(()=>e.open&&e.dataset.on==="1",2000,"que se abra "+id);return e;},
      pone=(app,i,v)=>{i.value=v;i.dispatchEvent(new app.w.Event("input",{bubbles:true}));},
      guarda=async app=>{app.$("#manoGo").click();await app.hasta(()=>!app.$("#planov").classList.contains("show"),3000,"que cierre");await app.espera(0);},
      hoja=app=>app.$("#planov").classList.contains("show"),
      principales=(app,k)=>{const b=app.w.routineBuckets(k,D),l=b.ent.concat(b.se,b.fin).filter(x=>!x.calienta).map(x=>x.id);return app.w.effList(k,D).filter(id=>l.indexOf(id)>=0);},
      sale=async app=>{if(hoja(app)){app.w.history.back();await app.hasta(()=>!hoja(app),3000,"que cierre");}app.reiniciarMemoria();};

    test("sin clave, «Añadir series» abre los ejercicios de la rutina con lo de la última vez puesto, y al guardar quedan en ese día",async app=>{
      await siembra(app);const ult=id=>{const l=app.leer("rp_logs")[id]||[];return l.filter(r=>(r.sets||[]).length&&r.date<D).pop();};
      await abre(app);const ids=principales(app,K);expect(lista(app).map(e=>e.dataset.id)).toEqual(ids);
      const con=ids.filter(id=>app.w.iaRegistrable(id)&&ult(id));expect(con.length).toBeGreaterThan(3);
      con.forEach(id=>expect([id,de(app,id).dataset.on,app.$$('#planBody .mano[data-id="'+id+'"] .sefrow').map(r=>[...r.querySelectorAll("input")].map(i=>i.value))])
        .toEqual([id,"1",ult(id).sets.map(s=>app.ev("EX")[id].load?[app.w.fmtC(s.w),String(s.reps)]:[String(s.reps)])]));
      expect(txt(app.$("#planTitle"))).toBe("Pierna · "+D.slice(8)+"/"+D.slice(5,7));
      const n=lista(app).filter(e=>e.dataset.on==="1").length;expect(txt(app.$("#manoGo"))).toBe("Guardar "+n+" ejercicios");
      await guarda(app);const h=app.w.histIndex()[D].filter(x=>x.key===K);expect(h.length).toBe(1);
      expect([!!h[0].manual,h[0].exDone,h[0].sets,h[0].time,app.w.aMedias(h[0])]).toEqual([false,n,con.reduce((a,id)=>a+ult(id).sets.length,0),"",false]);
      /* HU-128: se puede completar, pero esa misma (por su hora), no apuntar otra encima */
      expect(boton(app).getAttribute("onclick")).toBe("manoAbre('"+K+"',0,'"+h[0].iso+"')");expect(txt(app.$("#histBody"))).not.toContain("Sin series anotadas");expect(txt(app.$("#toast"))).toContain("Series guardadas");
      app.reiniciarMemoria();});
    test("lo guardado es lo mismo que habría guardado el entrenador con registrar_sesion: las propuestas no pueden salir distintas",async app=>{
      for(const [k,d] of [[K,F.dueno],[A,F.madre],["gym_empuje",F.dosAnos]]){
        await siembra(app,k,d);const antes=foto(app);await abre(app);
        const ejs=lista(app).filter(e=>e.dataset.on==="1").map(e=>{const id=e.dataset.id,ld=app.w.iaMedida(id)!=="reps";
          return {ejercicio_id:id,series:!app.w.iaRegistrable(id)?[]:[...e.querySelectorAll(".sefrow")].map(r=>{const i=[...r.querySelectorAll("input")].map(x=>x.value===""?null:Number(x.value.replace(",",".")));return {peso_kg:ld?i[0]:null,reps:i[i.length-1],podia_mas:null};})};});
        expect(ejs.length).toBeGreaterThan(3);await guarda(app);const mio=foto(app),sug=ejs.map(x=>JSON.stringify(app.w.todayTarget(k,x.ejercicio_id)));
        CLAVES.forEach((c,i)=>{if(antes[i]==null)localStorage.removeItem(c);else localStorage.setItem(c,antes[i]);});app.w.eval("sessCommitted=0");
        const c={tipo:"registrar_sesion",dia:D,rutina:k,ejercicios:ejs,hora:null,minutos:null,otra_vez:false,completa:null};
        expect(app.ev("ENT_TIPOS").registrar_sesion.v(c).e).toBe(undefined);expect(app.ev("ENT_TIPOS").registrar_sesion.h(c)).toBe(true);
        expect(foto(app)).toEqual(mio);expect(ejs.map(x=>JSON.stringify(app.w.todayTarget(k,x.ejercicio_id)))).toEqual(sug);}
      app.reiniciarMemoria();});
    /* las claves que esta hoja estrena (rp_logs, rp_logged…) no estaban en la foto, y Deshacer las dejaba */
    test("en un teléfono sin un solo registro, Deshacer también quita las series que añadió (v59)",async app=>{
      const L=app.w.localStorage,todo=()=>JSON.stringify(Object.keys(L).filter(k=>k.indexOf("rp_")===0).sort().map(k=>[k,L.getItem(k)]));
      await siembra(app,K,F.vacio,{});L.removeItem("rp_logs");const antes=todo(),id=principales(app,K).find(x=>app.ev("EX")[x].load===true);
      await abre(app);const e=await despliega(app,id);[...e.querySelectorAll(".sefrow")].forEach(r=>{const i=r.querySelectorAll("input");pone(app,i[0],"40");pone(app,i[1],"10");});
      await guarda(app);expect((app.leer("rp_logs")[id]||[]).length).toBe(1);expect(todo()===antes).toBe(false);
      app.$("#toast button").click();await app.hasta(()=>todo()===antes,2000,"que vuelva a como estaba").catch(()=>0);
      expect(todo()).toBe(antes);expect(!!boton(app)).toBe(true);app.reiniciarMemoria();});
    test("se corrige un peso, se quita una serie, se añade otra y se quita un ejercicio; Deshacer lo deja todo como estaba",async app=>{
      await siembra(app);const antes=foto(app),con=principales(app,K).filter(id=>app.ev("EX")[id].load===true&&(app.leer("rp_logs")[id]||[]).some(r=>(r.sets||[]).length>2)),[a,b]=con;
      await abre(app);const e=await despliega(app,a),n=e.querySelectorAll(".sefrow").length;
      pone(app,e.querySelector(".sefrow input"),"82,5");expect(dice(app,a)).toContain("82,5 kg");
      e.querySelectorAll(".sefrow .minibtn")[1].click();expect([...e.querySelectorAll(".sefrow b")].map(txt)).toEqual(Array.from({length:n-1},(x,i)=>String(i+1)));
      const mas=[...e.querySelectorAll("button")].find(x=>txt(x)==="Añadir serie");mas.click();mas.click();expect(e.querySelectorAll(".sefrow").length).toBe(n+1);
      const f=await despliega(app,b);[...f.querySelectorAll("button")].find(x=>txt(x)==="No lo hice").click();expect([f.dataset.on,f.open,dice(app,b)]).toEqual(["0",false,"No lo hiciste"]);
      expect(app.doc.activeElement).toBe(f.querySelector("summary"));
      await guarda(app);const L=app.leer("rp_logs"),r=L[a].find(x=>x.date===D);
      expect([r.sets.length,r.sets[0].w,r.k]).toEqual([n+1,82.5,K]);expect(r.sets[n].w).toBe(r.sets[n-1].w);expect((L[b]||[]).some(x=>x.date===D)).toBe(false);
      /* en su sitio, no al final: lo ultimo sigue siendo lo ultimo */
      const f0=L[a].map(x=>x.date);expect(f0).toEqual(f0.slice().sort());
      app.$$("#toast button").find(x=>txt(x)==="Deshacer").click();expect(foto(app)).toEqual(antes);expect(!!boton(app)).toBe(true);
      app.reiniciarMemoria();});
    test("de lo que nunca se anotó no se inventa nada: hay que tocarlo, y si falta el peso dice cuál y no guarda",async app=>{
      await siembra(app,K,F.vacio);const antes=foto(app);await abre(app);
      expect(lista(app).map(e=>e.dataset.on||String(e.querySelector("input").checked)).filter(x=>x!=="0"&&x!=="false")).toEqual([]);expect(txt(app.$("#manoGo"))).toBe("Guardar");
      app.$("#manoGo").click();expect(txt(app.$("#manoErr"))).toBe("Toca al menos un ejercicio de los que hiciste.");
      const id=principales(app,K).find(x=>app.ev("EX")[x].load===true&&!app.ev("EX")[x].bw),e=await despliega(app,id),filas=()=>[...e.querySelectorAll(".sefrow")];
      expect(filas().length).toBe(app.w.dose(K,id).sets);expect(filas().map(r=>r.querySelector("input").value).join("")).toBe("");
      e.querySelector("summary").click();await app.hasta(()=>!e.open,2000,"que se pliegue");expect(dice(app,id)).toContain("falta el peso");
      app.$("#manoGo").click();expect(txt(app.$("#manoErr"))).toBe(app.ev("EX")[id].name+", serie 1: falta el peso.");expect([e.open,app.doc.activeElement===filas()[0].querySelector("input"),hoja(app)]).toEqual([true,true,true]);
      expect(foto(app)).toEqual(antes);
      filas().forEach(r=>pone(app,r.querySelector("input"),"900"));app.$("#manoGo").click();expect(txt(app.$("#manoErr"))).toContain("el peso no cuadra");expect(foto(app)).toEqual(antes);
      filas().forEach(r=>pone(app,r.querySelector("input"),"40"));expect(txt(app.$("#manoErr"))).toBe("");expect(txt(app.$("#manoGo"))).toBe("Guardar 1 ejercicio");await guarda(app);
      expect(app.leer("rp_logs")[id][0].sets.map(s=>s.w)).toEqual(filas().map(()=>40));
      /* a mano ya contaba, y ponerle las series de uno solo no se la quita */
      const h=app.w.histIndex()[D][0];expect([h.exDone,h.completa,app.w.aMedias(h)]).toEqual([1,true,false]);app.reiniciarMemoria();});
    test("lo que en casa no lleva cifras se marca, y «solo una parte» sigue siendo solo una parte",async app=>{
      await siembra(app,A,F.madre);const h=app.leer("rp_history"),i=h.findIndex(x=>x.manual);h[i].completa=false;app.w.jset("rp_history",h);
      await abre(app);const sin=lista(app).filter(e=>!app.w.iaRegistrable(e.dataset.id));expect(sin.length).toBeGreaterThan(0);
      const c=sin[0].querySelector("input");expect([c.type,c.checked]).toEqual(["checkbox",true]);c.click();const n=lista(app).filter(e=>e.dataset.on==="1").length;expect(txt(app.$("#manoGo"))).toBe("Guardar "+n+" ejercicios");
      await guarda(app);const x=app.w.histIndex()[D].find(y=>y.key===A);
      expect([!!x.manual,x.exDone,x.completa,app.w.cuentaDe(x),x.ids.indexOf(sin[0].dataset.id)]).toEqual([false,n,false,1,-1]);app.reiniciarMemoria();});
    test("no sale en postura, ni si esa misma rutina está en curso; y dos a mano el mismo día se rellenan por separado",async app=>{
      await siembra(app,"postura_completa");app.w.renderHistory();expect(boton(app)).toBe(undefined);
      await siembra(app);const h=app.leer("rp_history"),i=h.findIndex(x=>x.manual),otra=Object.assign({},h[i],{mid:7});h.splice(i,0,otra);app.w.jset("rp_history",h);
      await abre(app);await guarda(app);expect(app.w.histIndex()[D].filter(x=>x.key===K).map(x=>[!!x.manual,x.mid===7]).sort()).toEqual([[false,false],[true,false]].sort());
      const HOY=F.fecha(0);app.reiniciarMemoria();app.sembrar(Object.assign(F.vacio(),{rp_session:{v:1,key:K,date:HOY,startedAt:F.inicio(20),lastAt:F.inicio(5),stepi:0,src:"guided",log:{hack_squat:[{w:80,reps:10,t:F.inicio(9)}]}},
        rp_history:[{key:K,name:"Pierna",iso:new Date(F.inicio(60)).toISOString(),day:"",date:HOY.split("-").reverse().join("/"),time:"",manual:true,mid:9}]}));
      app.w.show("history");app.w.calPick(HOY);expect(boton(app)).toBe(undefined);app.reiniciarMemoria();});
    test("si no cabe, o si entrenador.js no llega, lo dice y no se pierde nada",async app=>{
      await siembra(app);const antes=foto(app),W=app.w,g=W.entGuarda,c=W.entCarga,S=W.Storage.prototype.setItem;
      try{W.entGuarda=undefined;W.entCarga=()=>Promise.reject();W.renderHistory();boton(app).click();await app.hasta(()=>app.$("#planBody .caveatbox"),3000,"el aviso");expect(txt(app.$("#planBody"))).toContain("No se pudo abrir.");}
      finally{if(g)W.entGuarda=g;else delete W.entGuarda;W.entCarga=c;}
      W.history.back();await app.hasta(()=>!hoja(app),3000,"que cierre");await app.espera(60);
      await abre(app);try{W.Storage.prototype.setItem=function(k,v){if(k==="rp_logs")throw new W.DOMException("x","QuotaExceededError");return S.call(this,k,v);};app.$("#manoGo").click();}finally{W.Storage.prototype.setItem=S;}
      expect(hoja(app)).toBe(true);expect(txt(app.$("#manoErr"))).toContain("No cupo en el teléfono");expect(foto(app)).toEqual(antes);await sale(app);});
    test.pintado("a 320 px, también con la letra al 200 %, nada se sale y todo se toca con 44 px",async app=>{
      const f=app.frame,mal=[];
      try{for(const [w,pct] of [[320,100],[320,130],[320,200],[390,100]]){f.style.width=w+"px";app.doc.documentElement.style.setProperty("font-size",16*pct/100+"px","important");
        await siembra(app);await abre(app);const id=principales(app,K).find(x=>app.ev("EX")[x].load===true);await despliega(app,id);
        const c=app.$("#planBody"),r=c.getBoundingClientRect();if(c.scrollWidth>c.clientWidth+1)mal.push([w,pct,"se desborda"]);
        app.$$("#planBody summary,#planBody button,#planBody label.ck,#planBody .mano[open] input").forEach(e=>{const q=e.getBoundingClientRect();if(!q.width)return;if(q.height<43.5||q.width<(e.matches("input")?40:43.5)||q.right>r.right+1||q.left<r.left-1||e.scrollWidth>e.clientWidth+1&&!e.matches("input"))mal.push([w,pct,txt(e)||e.getAttribute("aria-label")||e.type,Math.round(q.width),Math.round(q.height)]);});
        await sale(app);}}
      finally{f.style.width="400px";app.doc.documentElement.style.removeProperty("font-size");app.reiniciarMemoria();}
      expect(mal).toEqual([]);});
  });
  /* Inicio decia «En curso, 2 de 13» y el Calendario, el mismo dia, «Sin actividad este día» */
  escenario("Calendario · la sesión sin cerrar (HU-121)",F.madre,()=>{
    const txt=e=>limpio(e?e.textContent:""),HOY=F.fecha(0),caja=app=>app.$("#calDay .cursoblock"),bot=app=>caja(app)&&caja(app).querySelector("button"),
      pon=(app,D)=>{app.reiniciarMemoria();app.sembrar(D);app.w.mergeCustom();},
      dia=(app,D)=>{app.w.irA("history");app.w.calPick(D);app.calma();},
      ses=(k,D,ids,mas)=>Object.assign({v:1,key:k,date:D,startedAt:F.inicio(30),lastAt:F.inicio(4),stepi:0,src:"guided",log:ids.reduce((o,id)=>{o[id]=Array.from({length:6},()=>({w:20,reps:10,t:F.inicio(9)}));return o;},{})},mas),
      /* «hechos» son los que tienen el visto (HU-95) */
      vistos=(k,D,ids)=>({[D]:{[k]:ids.reduce((o,id)=>{o[id]=true;return o;},{})}});
    test("hoy, el Calendario la enseña con las mismas cifras que Inicio, y «Continuar» lleva al mismo sitio, sin contarla antes de tiempo",app=>{
      pon(app,F.madre());app.w.show("home");app.w.renderHome();expect(txt(app.$("#todayCard .kick"))).toBe("En curso");const mt=txt(app.$("#todayCard .mt")),n=txt(app.$("#todayCard .tt"));
      app.$("#todayCard .today-go").click();const va=[app.activa(),app.ev("curRoutine"),app.ev("stepi")];
      pon(app,F.madre());const antes=app.foto();dia(app,HOY);const sum=txt(app.$("#histBody .calsum"));
      expect(txt(app.$("#calDay"))).not.toContain("Sin actividad este día.");expect(txt(caja(app).querySelector(".nm"))).toBe(n);
      expect(txt(caja(app).querySelector(".dt"))).toBe("En curso · "+mt.replace(" · sin cerrar",""));expect(txt(bot(app))).toBe("Continuar");
      expect(app.foto()).toEqual(antes);bot(app).click();expect([app.activa(),app.ev("curRoutine"),app.ev("stepi")]).toEqual(va);expect(va[0]).toBe("guided");
      /* todavia no es un entreno: el mes no la suma hasta guardarla */
      const D=F.madre();delete D.rp_session;D.rp_checks={};pon(app,D);dia(app,HOY);expect(txt(app.$("#histBody .calsum"))).toBe(sum);expect(caja(app)).toBe(null);app.reiniciarMemoria();});
    test("con todo hecho va a la lista a finalizar; abierta y sin nada hecho, el día sigue vacío; y olvidada hace rato dice desde cuándo",async app=>{
      const k="gym_empuje",l=(pon(app,F.vacio()),app.w.effList(k));
      pon(app,Object.assign(F.vacio(),{rp_session:ses(k,HOY,l),rp_checks:vistos(k,HOY,l)}));dia(app,HOY);expect(txt(caja(app).querySelector(".dt"))).toContain(l.length+" de "+l.length+" hechos");bot(app).click();expect([app.activa(),app.ev("curRoutine")]).toEqual(["routine",k]);
      pon(app,Object.assign(F.vacio(),{rp_session:ses(k,HOY,[])}));dia(app,HOY);expect(caja(app)).toBe(null);expect(txt(app.$("#calDay"))).toContain("Sin actividad este día.");
      await app.enZona("America/Bogota",()=>{const t=h=>new Date("2026-10-08T"+h+":00-05:00").getTime();
        pon(app,{rp_session:ses(k,"2026-10-08",[l[0]],{startedAt:t("08:00"),lastAt:t("08:20"),log:{[l[0]]:[{w:20,reps:10,t:t("08:20")}]}})});dia(app,"2026-10-08");
        expect(txt(caja(app).querySelector(".dt"))).toMatch(/^Sin cerrar desde las 08:20 · 0 de \d+ hechos · 1 serie$/);expect(txt(bot(app))).toBe("Continuar");},"2026-10-08T14:00:00-05:00");app.reiniciarMemoria();});
    test("la de otro día sale en su día y no hoy: se guarda o se descarta, y el Calendario queda al día",async app=>{
      const k="gym_empuje",AYER=F.fecha(1),l=(pon(app,F.vacio()),app.w.effList(k)).slice(0,3),t=F.momento(1,18,0).getTime(),
        D=()=>Object.assign(F.vacio(),{rp_session:ses(k,AYER,l,{startedAt:t-6e5,lastAt:t}),rp_checks:vistos(k,AYER,l)});
      pon(app,D());dia(app,HOY);expect(caja(app)).toBe(null);dia(app,AYER);expect(txt(caja(app).querySelector(".dt"))).toMatch(/^Sin cerrar · 3 de \d+ hechos · 18 series$/);expect(txt(bot(app))).toBe("Guardar");
      bot(app).click();expect([app.$("#finov").classList.contains("show"),txt(app.$("#finTitle"))]).toEqual([true,"Entreno sin cerrar"]);
      app.w.pideDescartar();app.w.discardSession();await app.hasta(()=>!app.$("#finov").classList.contains("show"),3000,"que cierre");await app.espera(60);
      expect([app.activa(),caja(app)]).toEqual(["history",null]);expect(txt(app.$("#calDay"))).toContain("Sin actividad este día.");
      pon(app,D());dia(app,AYER);bot(app).click();app.calma();app.w.confirmFinish();await app.espera(60);const h=app.leer("rp_history");expect(h.map(x=>[x.key,x.exDone])).toEqual([[k,3]]);expect(app.leer("rp_session")).toBe(null);
      expect(app.activa()).toBe("guided");app.w.show("home");app.reiniciarMemoria();});
    test.pintado("a 320 px, también con la letra al 200 %, la tarjeta cabe y su botón mide 44 px",app=>{
      const f=app.frame,mal=[];
      try{for(const [w,pct] of [[320,100],[320,200],[360,130]]){f.style.width=w+"px";app.doc.documentElement.style.setProperty("font-size",16*pct/100+"px","important");pon(app,F.madre());dia(app,HOY);
        const c=caja(app),r=c.getBoundingClientRect(),b=bot(app).getBoundingClientRect();if(c.scrollWidth>c.clientWidth+1||r.right>w||b.right>r.right||b.height<43.5||b.width<43.5)mal.push([w,pct,Math.round(b.width),Math.round(b.height)]);}}
      finally{f.style.width="400px";app.doc.documentElement.style.removeProperty("font-size");app.reiniciarMemoria();}
      expect(mal).toEqual([]);});
  });
})();
