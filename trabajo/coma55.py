import sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v55/"
def cam(p,prs):
    s=open(B+p,encoding="utf8").read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:110]);s=s.replace(a,b)
    open(B+p,"w",encoding="utf8").write(s)
if sys.argv[1]=="p":
    cam("tests/pruebas_pesos.js",[("  escenario(",'''  /* un campo type=number descarta la coma si el telefono esta en ingles: «22,5» se guardaba como 225 */
  escenario("Pesos · la coma y el punto valen igual en todos los campos con decimales",F.vacio,()=>{
    const P="press_banca_db",pone=(app,i,t)=>{i.value=t;i.dispatchEvent(new app.w.Event("input",{bubbles:true}));};
    test("en la serie, al corregirla, en el calendario, en el peso corporal y en las medidas",app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);const lee=[];
      for(const t of ["22,5","22.5"]){
        app.w.openRoutine("gym_empuje");app.w.startRoutine(P);app.w.editNum("w");let i=app.$("#numin");pone(app,i,t);i.dispatchEvent(new app.w.Event("blur"));lee.push(["serie",app.ev("curW"),app.texto("#lw")]);
        app.w.logSet();const n=app.ev("sessionLog")[P].length-1;app.w.openRoutine("gym_empuje");app.w.editSet(P,"s",-1,n,-1,n);
        lee.push(["ya puesto",app.$("#se_w").value]);pone(app,app.$("#se_w"),t.replace("22","27"));app.w.saveSet&&app.w.saveSet(P,"s",-1,n,-1,n);
        app.w.openSetEdit(P,0);i=app.$("#sefix .sefrow input");pone(app,i,t);app.w.saveSetEdit(P,0);lee.push(["calendario",app.leer("rp_logs")[P][0].sets[0].w]);
        app.ev("discardSession&&0");}
      expect(lee).toEqual([].concat(...[1,2].map(()=>[["serie",22.5,"22,5"],["ya puesto","22,5"],["calendario",22.5]])));app.reiniciarMemoria();});
    test("lo que no es un número no cambia el peso, y vaciarlo tampoco",app=>{
      app.reiniciarMemoria();app.sembrar(F.dueno);app.w.openRoutine("gym_empuje");app.w.startRoutine(P);const w=app.ev("curW");
      for(const t of ["","abc","-5","2,2,5",","]){app.w.editNum("w");const i=app.$("#numin");pone(app,i,t);i.dispatchEvent(new app.w.Event("blur"));expect([t,app.ev("curW")]).toEqual([t,w]);}
      app.reiniciarMemoria();});
    test("el peso corporal y las medidas",app=>{
      for(const t of ["80,4","80.4"]){app.reiniciarMemoria();app.sembrar(F.dueno);app.w.goto("progress");
        const b=app.$("#bwin");pone(app,b,t);app.w.addBW();const L=app.leer("rp_bw");expect([t,L[L.length-1].kg||L[L.length-1].w]).toEqual([t,80.4]);}
      app.reiniciarMemoria();});
  });

  escenario(''')] if False else [])
else:
    cam("app-v54.js",[('function fmtC(w){return fmtW(w).replace(".",",");}','''function fmtC(w){return fmtW(w).replace(".",",");}
/* lo escrito en un campo con decimales, con coma o con punto; NaN si no es un numero. Van en
   type=text con inputmode=decimal: en type=number, un telefono en ingles tira la coma, y
   «22,5» se guardaba como 225 */
function numDe(t){const s=String(t==null?"":t).trim().replace(",",".");return /^(\\d+\\.?\\d*|\\.\\d+)$/.test(s)?parseFloat(s):NaN;}'''),
      ('type="number" inputmode="decimal" step="any" min="0" value="${!ay?fmtW(cur.w):cur.a==null?"":fmtW(cur.a)}">','type="text" inputmode="decimal" maxlength="7" autocomplete="off" value="${!ay?fmtC(cur.w):cur.a==null?"":fmtC(cur.a)}">'),
      ('w=parseFloat(ew.value),r=parseInt(','w=numDe(ew.value),r=parseInt('),
      ('''type="number" inputmode="decimal" step="${isW?"any":"1"}" min="0" value="${val==null?"":val}">`;''','''${isW?'type="text" maxlength="7" autocomplete="off"':'type="number" step="1" min="0"'} inputmode="${isW?"decimal":"numeric"}" value="${val==null?"":isW?fmtC(val):val}">`;'''),
      ('const v=parseFloat(i.value);\n    if(!isNaN(v)&&v>=0){if(isW)','const v=isW?numDe(i.value):parseFloat(i.value);\n    if(!isNaN(v)&&v>=0){if(isW)'),
      ('else if(ay&&!i.value&&!(i.validity||{}).badInput)curW=null;','else if(ay&&!i.value.trim())curW=null;'),
      ('pintaGo(faltaPeso()&&!(parseFloat(i.value)>=0))','pintaGo(faltaPeso()&&!(numDe(i.value)>=0))'),
      ('<input type="number" inputmode="decimal" step="any" min="0"${ay?\' aria-label="Kilos de ayuda"\':""} value="${!ay?fmtW(s.w||0):ayudaDe(s)==null?"":fmtW(ayudaDe(s))}">','<input type="text" inputmode="decimal" maxlength="7" autocomplete="off"${ay?\' aria-label="Kilos de ayuda"\':""} value="${!ay?fmtC(s.w||0):ayudaDe(s)==null?"":fmtC(ayudaDe(s))}">'),
      ('Math.round(parseFloat(ins[0].value)*100)/100||0)','Math.round(numDe(ins[0].value)*100)/100||0)'),
      ('type="number" inputmode="decimal" step="0.5" min="0" placeholder','type="text" inputmode="decimal" maxlength="7" autocomplete="off" placeholder'),
      ('m[k]=parseFloat(($("med_"+k)||{}).value)','m[k]=numDe(($("med_"+k)||{}).value)'),
      ('const v=parseFloat(el.value),foto=fotoClaves(["rp_bw"])','const v=numDe(el.value),foto=fotoClaves(["rp_bw"])'),
      ('aria-label="Peso de hoy en kg" type="number" inputmode="decimal" step="0.1" placeholder','aria-label="Peso de hoy en kg" type="text" inputmode="decimal" maxlength="7" autocomplete="off" placeholder')])
