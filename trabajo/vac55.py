import sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v55/"
def cam(p,a,b):
    s=open(B+p,encoding="utf8").read();assert s.count(a)==1,(p,s.count(a),a[:80]);open(B+p,"w",encoding="utf8").write(s.replace(a,b))
if sys.argv[1]=="p":
    cam("tests/pruebas_rutinas.js",'''  escenario("Rutinas · el editor (HU-86)",F.vacio,()=>{
''','''  /* las de postura no traen relevos (swaps), y «Editar rutina» las dejaba en blanco */
  escenario("Rutinas · todas se abren, se editan y se cambian, también las que no traen relevos",F.vacio,()=>{
    test("la pantalla, el editor, las alternativas, «Cambiar ejercicio», la copia y agregar uno: sin errores y con algo que leer",async app=>{
      const mal=[],ve=(k,q,f,s)=>{let e="";try{f();}catch(x){e=x.message;}if(e||txt(app.$(s)).length<20)mal.push([k,q,e||"vacía"]);};
      for(const k of Object.keys(app.ev("FABRICA"))){siembra(app,{});const id=app.w.effList(k)[0];
        ve(k,"abrir",()=>app.w.openRoutine(k),"#routine");ve(k,"editar",()=>app.w.openEditor(k),"#editor");
        ve(k,"alternativas",()=>app.w.openAlt(id),"#swapBody");app.w.closeSwap();await sinHojas(app);
        ve(k,"cambiar",()=>app.w.openSwap(k,id),"#swapBody");app.w.closeSwap();await sinHojas(app);
        ve(k,"poner",()=>{const r=app.w.ponEnRutina(k,"gato_camello");if(!r.ok&&!/ya está/.test(r.motivo))throw new Error(r.motivo);},"#editor");
        ve(k,"copiar",()=>{const c=app.w.guardaRutina({name:"Copia",de:k});app.w.openEditor(c);},"#editor");}
      expect(mal).toEqual([]);app.reiniciarMemoria();});
  });

  escenario("Rutinas · el editor (HU-86)",F.vacio,()=>{
''')
else:
    cam("app-v54.js","const FABRICA=Object.assign(Object.create(null),ROUTINES);","/* las de postura no traen relevos: vacio, y no sin campo */\nObject.values(ROUTINES).forEach(r=>{r.swaps=r.swaps||{};});\nconst FABRICA=Object.assign(Object.create(null),ROUTINES);")
