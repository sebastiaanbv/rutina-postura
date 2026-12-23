/* El cuerpo con los musculos (HU-82): los trazos de anatomia.js y lo que MAPA
   enciende con ellos. Se mide la geometria que pinta el navegador (getBBox), no
   el texto: una ruta mal asignada o fuera del encuadre no se ve en el DOM. */
(function(){
  const F=Fixtures;
  const luz=c=>{const v=(c.match(/[\d.]+/g)||[]).slice(0,3).map(x=>{x=x/255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4);});return .2126*v[0]+.7152*v[1]+.0722*v[2];};
  const contraste=(a,b)=>{const x=luz(a),y=luz(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  /* lo claro (l) y lo vivo (c) de un color, como los ve el ojo (OKLab): el contraste solo mide lo claro */
  const oklab=q=>{const v=(q.match(/[\d.]+/g)||[]).slice(0,3).map(x=>{x=x/255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4);}),
    [l,m,s]=[[.41222,.53633,.05145],[.2119,.6807,.1074],[.0883,.28172,.62998]].map(f=>Math.cbrt(f[0]*v[0]+f[1]*v[1]+f[2]*v[2]));
    return {l:.21045*l+.79362*m-.00407*s,c:Math.hypot(1.978*l-2.42859*m+.45059*s,.0259*l+.78277*m-.80868*s)};};
  /* una caja a la vista donde medir */
  const enCaja=(app,html,fn)=>{const d=app.doc.createElement("div");d.style.cssText="position:absolute;left:0;top:0;width:200px;height:200px";d.innerHTML=html;
    app.doc.body.appendChild(d);try{return fn(d.querySelector("svg"),d);}finally{d.remove();}};
  const conCuerpo=(app,c,fn)=>{const p=app.leer("rp_prefs")||{},v=p.cuerpo;p.cuerpo=c;localStorage.setItem("rp_prefs",JSON.stringify(p));
    try{return fn();}finally{if(v===undefined)delete p.cuerpo;else p.cuerpo=v;localStorage.setItem("rp_prefs",JSON.stringify(p));}};
  const TAMS=["mini","fila","apoyo","guiado"];

  escenario("Cuerpo · los trazos",F.dueno,()=>{
    test("cada zona tiene su ruta en los dos cuerpos, y nada sobra",app=>{
      const DE=app.ev("MAPA").DE,hay=app.$$("#anatomia path").map(p=>p.id).sort(),debe=[];
      ["h","m"].forEach(q=>["f","e"].forEach(v=>["","-_"].concat(DE[v].map(k=>"-"+k)).forEach(k=>debe.push("an-"+q+v+k))));
      ["","-_"].concat(DE.l.map(k=>"-"+k)).forEach(k=>debe.push("an-pl"+k));
      expect(hay).toEqual(debe.sort());
      const Z=app.ev("ZNAME");expect(Object.keys(DE).reduce((a,v)=>a.concat(DE[v]),[]).filter(k=>!Z[k])).toEqual([]);});
    test("de frente y de espalda, cada zona pinta en los dos lados del cuerpo, a la misma altura",app=>{
      const mal=[];["h","m"].forEach(q=>["f","e"].forEach(v=>app.ev("MAPA").DE[v].forEach(k=>{
        const b=app.$("#an-"+q+v+"-"+k).getBBox(),t=app.$("#an-"+q+v).getBBox(),eje=t.x+t.width/2,c=b.x+b.width/2;
        if(!(b.width>40&&b.height>20)||Math.abs(c-eje)>t.width*.03)mal.push([q+v,k,Math.round(c-eje)]);})));
      expect(mal).toEqual([]);});
    test("el hombro frontal queda por dentro del lateral",app=>{["h","m"].forEach(q=>{
      const a=app.$("#an-"+q+"f-delt_anterior").getBBox(),l=app.$("#an-"+q+"f-delt_lateral").getBBox();
      expect([q,l.x<a.x&&l.x+l.width>a.x+a.width]).toEqual([q,true]);});});
    test("un mapa pintado antes de que lleguen los trazos aparece solo al llegar",app=>{
      const an=app.$("#anatomia"),padre=an.parentNode;an.remove();
      try{enCaja(app,app.w.zonaSVG("press_banca_db","fila"),svg=>{const u=svg.querySelector(".m1");
        expect(u.getBBox().width).toBe(0);padre.appendChild(an);expect(u.getBBox().width).toBeGreaterThan(100);});}
      finally{if(!an.isConnected)padre.appendChild(an);}});
  });

  escenario("Cuerpo · lo que enciende cada ejercicio",F.dueno,()=>{
    ["h","m"].forEach(q=>test("todos, en los cuatro tamaños, enseñan su músculo principal entero dentro del dibujo ("+(q==="h"?"hombre":"mujer")+")",app=>conCuerpo(app,q,()=>{
      const Z=app.ev("ZONAS"),mal=[];expect(Object.keys(Z).length).toBeGreaterThan(90);
      Object.keys(Z).forEach(id=>TAMS.forEach(t=>enCaja(app,app.w.zonaSVG(id,t),svg=>{const vb=svg.viewBox.baseVal,m=Array.from(svg.querySelectorAll(".m1"));
        if(!m.length)mal.push([id,t,"nada"]);
        /* las de los brazos se salen del recorte de cerca por los codos: vale que se vean casi enteras */
        m.forEach(u=>{const b=u.getBBox(),g=u.closest("g"),dx=g?g.transform.baseVal[0].matrix.e:0,x=b.x+dx,
          visto=Math.max(0,Math.min(x+b.width,vb.x+vb.width)-Math.max(x,vb.x))*Math.max(0,Math.min(b.y+b.height,vb.y+vb.height)-Math.max(b.y,vb.y))/(b.width*b.height);
          if(!(visto>.9))mal.push([id,t,u.getAttribute("href"),+visto.toFixed(2)]);});})));
      expect(mal).toEqual([]);})));
    test("los de ayuda van en otro tono, menos en la miniatura; y de cerca solo si caben todos",app=>{
      const cl=(id,t)=>enCaja(app,app.w.zonaSVG(id,t),svg=>[svg.querySelectorAll(".m1").length,svg.querySelectorAll(".m2").length,svg.getAttribute("viewBox").indexOf("0 0 ")===0]);
      expect(cl("press_banca_db","mini")).toEqual([1,0,false]);expect(cl("press_banca_db","fila")).toEqual([1,2,false]);
      expect(cl("press_banca_db","apoyo")).toEqual([1,2,true]);
      /* core con flexor de cadera: torso y muslo, cuerpo entero */
      expect(cl("dead_bug","fila")).toEqual([1,1,true]);
      /* a dos vistas, el gemelo por las dos */
      expect(cl("elevacion_talones_pie","guiado")).toEqual([2,0,true]);});
    test("el platisma y la lengua solo se dibujan si son lo que se trabaja",app=>{
      const n=(id,k)=>enCaja(app,app.w.zonaSVG(id,"guiado"),svg=>svg.querySelectorAll('[href="#an-pl-'+k+'"]').length);
      expect([n("chin_tuck","platisma"),n("mandibula_platisma","platisma"),n("chin_tuck","lengua"),n("mewing_lengua","lengua")]).toEqual([0,1,0,1]);});
    test("un ejercicio sin zona, o con una que no existe, deja el cuerpo sin encender",app=>{
      expect(enCaja(app,app.w.zonaSVG("no_existe","guiado"),svg=>[svg.querySelectorAll("use").length>20,svg.querySelectorAll(".m1,.m2").length])).toEqual([true,0]);
      expect(enCaja(app,app.ev("MAPA").dibuja(["frente"],["zzz"],["yyy"]),svg=>svg.querySelectorAll(".m1,.m2").length)).toBe(0);});
  });

  escenario("Cuerpo · hombre o mujer",F.dueno,()=>{
    test("se elige en Ajustes, se guarda y cambia el dibujo; un valor raro no lo rompe",app=>{
      app.sembrar(F.dueno);app.reiniciarMemoria();app.ajuste();
      const b=c=>app.$('#cuerpoSeg button[data-c="'+c+'"]'),est=()=>["h","m"].map(c=>b(c).getAttribute("aria-pressed")).join(),
        ref=()=>enCaja(app,app.w.zonaSVG("remo_db","fila"),svg=>svg.querySelector(".m1").getAttribute("href"));
      expect([est(),ref()]).toEqual(["true,false","#an-he-espalda"]);
      b("m").click();expect([est(),ref(),app.leer("rp_prefs").cuerpo]).toEqual(["false,true","#an-me-espalda","m"]);
      app.w.renderState({v:"settings"});expect(est()).toBe("false,true");
      const p=app.leer("rp_prefs");p.cuerpo={a:1};localStorage.setItem("rp_prefs",JSON.stringify(p));app.reiniciarMemoria();
      expect(ref()).toBe("#an-he-espalda");});
    test("Créditos nombra de quién es el cuerpo, y LICENSE también",async app=>{
      app.ajuste("acerca");expect(app.texto("#settings")).toContain("react-native-body-highlighter");
      expect(await (await fetch("../LICENSE")).text()).toContain("ELABBASSI Hicham");});
  });

  escenario("Cuerpo · la intensidad de cada músculo",F.dueno,()=>{
    test("cuatro tonos, y sin color lo que no se trabajó o no es un número",app=>enCaja(app,app.w.cuerpoCalor({pecho:1,espalda:.26,biceps:.25,triceps:.01,core:0,gluteo:7,isquios:NaN,lumbar:-1,zzz:1}),svg=>{
      const c=k=>Array.from(svg.querySelectorAll('use[href$="-'+k+'"]')).map(u=>u.getAttribute("class")||"");
      expect(["pecho","espalda","biceps","triceps","core","gluteo","isquios","lumbar"].map(k=>k+":"+c(k).join()))
        .toEqual(["pecho:mc4","espalda:mc2","biceps:mc1","triceps:mc1,mc1","core:","gluteo:mc4","isquios:","lumbar:"]);
      expect(svg.getAttribute("aria-hidden")).toBe("true");}));
    test("los tonos van de menos a más en los dos temas, y el encendido se distingue del que descansa",app=>{
      const w=app.w,antes=w.loadTheme(),mal=[];
      try{["light","dark"].forEach(t=>{w.applyTheme(t);enCaja(app,app.w.cuerpoCalor({}),svg=>{const u=svg.querySelectorAll("use")[2],col=k=>{u.setAttribute("class",k);return w.getComputedStyle(u).fill;};
        const base=col(""),l=["mc1","mc2","mc3","mc4"].map(k=>contraste(col(k),base));
        if(!(contraste(col("m1"),base)>=3))mal.push([t,"m1",contraste(col("m1"),base)]);
        if(!(l[0]>1.1&&l[1]>l[0]*1.15&&l[2]>l[1]*1.15&&l[3]>l[2]*1.15))mal.push([t,l]);});});}
      finally{w.applyTheme(antes);}
      expect(mal).toEqual([]);});
    /* HU-130: en oscuro el ultimo tono era casi blanco: mas claro que los demas y con menos color, cuando la leyenda dice «Más color, más cerca» */
    test("más color es más color: cada tono es más vivo que el anterior, el músculo que más trabaja es el más vivo y ninguno acaba en blanco",app=>{
      const w=app.w,antes=w.loadTheme(),mal=[];
      try{["light","dark"].forEach(t=>{w.applyTheme(t);enCaja(app,app.w.cuerpoCalor({}),svg=>{const u=svg.querySelectorAll("use")[2],col=k=>{u.setAttribute("class",k);return oklab(w.getComputedStyle(u).fill);};
        const l=["","mc1","mc2","mc3","mc4"].map(col),m1=col("m1"),m2=col("m2");
        l.forEach((x,i)=>{if(i&&!(x.c>l[i-1].c+.02))mal.push([t,"mc"+i+" no es más vivo",x.c,l[i-1].c]);if(x.l>(t==="dark"?.72:.88))mal.push([t,"mc"+i+" casi blanco",x.l]);});
        if(!(m1.c>=m2.c*1.6))mal.push([t,"la ayuda compite con el principal",m1.c,m2.c]);
        if(!(m1.c>=.18&&l[4].c>=.18))mal.push([t,"apagados",m1.c,l[4].c]);});});}
      finally{w.applyTheme(antes);}
      expect(mal).toEqual([]);});
  });
})();
