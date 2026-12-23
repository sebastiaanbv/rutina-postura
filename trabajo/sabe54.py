import sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v54/"
def cam(p,prs):
    s=open(B+p,encoding="utf8").read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:100]);s=s.replace(a,b)
    open(B+p,"w",encoding="utf8").write(s)
if sys.argv[1]=="p":
    cam("tests/pruebas_agregar.js",[('''    test("en «Alternativas» también busca palabra por palabra",async app=>{''',
'''    /* los que se crearon antes de que el nombre dijera el musculo no suman a la semana, y nada lo decia */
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
    test("en «Alternativas» también busca palabra por palabra",async app=>{''')])
else:
    cam("app-v53.js",[('''function cxBusca(){cxYa();if(!cx||!cx.nuevo||''','''function cxBusca(){cxYa();cxSabe();if(!cx||!cx.nuevo||'''),
     ('''if(cx.nuevo&&!cx.fig)cxPon("");else cxOtros();}''','''if(cx.nuevo&&!cx.fig)cxPon("");else{cxOtros();cxSabe();}}
/* en uno que ya estaba, sin musculo y con un nombre que lo dice, se ofrece; ya: ponerlo. Nada
   mas cambia: las series y el descanso los puso la persona */
function cxSabe(ya){const el=$("cx_pide"),n=$("cx_name").value.trim();if(!el||!cx||cx.nuevo)return;
  const d=n&&!$("cx_zona").value&&typeof deduceEj==="function"?deduceEj(n,{eq:$("cx_eq").value}):null,z=d&&CXZONAS.indexOf(d.p[0])>=0?d.p[0]:"",q=z&&!$("cx_eq").value&&EQ[d.eq]?d.eq:"";
  if(ya&&z){$("cx_zona").value=z;if(q)$("cx_eq").value=q;if(!document.querySelector('#swapBody .cxz .mchip[aria-pressed="true"]'))document.querySelectorAll("#swapBody .cxz .mchip").forEach(x=>x.setAttribute("aria-pressed",String(d.s2.indexOf(x.dataset.z)>=0)));
    el.innerHTML="";cxOtros();$("cx_zona").focus({preventScroll:true});return;}
  el.innerHTML=z?`<div class="cxpide">Sin músculo no suma a tu semana</div><div class="optsub">Por su nombre: ${esc(zonaLabel(z))}${q?" · "+esc(EQ[q][1]):""}.</div> <button type="button" class="minibtn" onclick="cxSabe(true)">Ponerlo</button>`:"";}''')])
    cam("DISENO.md",[("- **Los datos no dependen del dibujo** (HU-102).","- **Los propios de antes, sin músculo, se completan al editarlos**: si el nombre lo dice, «Ponerlo» pone el músculo y el\n  aparato que falten, y no toca las series ni el descanso (`cxSabe`).\n- **Los datos no dependen del dibujo** (HU-102).")])
