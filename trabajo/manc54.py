import sys
B="/tmp/claude-0/s/413735087507/scratchpad/wt/v54/"
def cam(p,prs):
    s=open(B+p,encoding="utf8").read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:100]);s=s.replace(a,b)
    open(B+p,"w",encoding="utf8").write(s)
if sys.argv[1]=="p":
    cam("tests/pruebas_casa.js",[('''    test("los kg movidos se cuentan igual: lo anotado por las repeticiones, sin doblar por mancuerna ni por lado",app=>{''',
'''    /* todo lo que venia de la biblioteca decia «por mancuerna», tambien la copa, la pesa rusa y el disco */
    test("lo de la biblioteca que se hace con una sola mancuerna, disco o pesa rusa no dice «por mancuerna»; lo de dos, sí",async app=>{
      app.reiniciarMemoria();app.sembrar(F.vacio);await app.w.bibCarga();
      const UNA=("dumbbell-glute-bridge dumbbell-side-bend dumbbell-skull-crusher dumbbell-sumo-squat heel-elevated-goblet-squat kettlebell-romanian-deadlift kettlebell-swing plate-front-raise single-arm-dumbbell-tricep-extension "
        +"single-dumbbell-skullcrusher torso-twist-stretch tricep-kickback weighted-crunch weighted-push-up weighted-russian-twist").split(" "),
        L=app.w.BIB.filter(b=>b.eq==="mancuerna"&&!b.yaEs),una=[];expect(L.length).toBeGreaterThan(30);
      L.forEach(b=>{const x=app.w.creaEjercicio({fig:b.s,de:"gym_empuje"}),id=typeof x==="string"?x:x.id;if(!app.w.porMancuerna(id))una.push(b.s);
        expect([b.s,app.w.fmtSet({w:10,reps:8},id,true).indexOf("c/u")>=0]).toEqual([b.s,UNA.indexOf(b.s)<0]);});
      expect(una.sort()).toEqual(UNA.slice().sort());
      /* uno propio, por como lo llamo la persona */
      [["Remo a una mano con mancuerna",false],["Curl con mancuernas",true],["Press con mancuerna",true],["Sentadilla con pesa rusa",false]].forEach(([n,dos])=>{
        const x=app.w.creaEjercicio({name:n,eq:"mancuerna",de:"gym_empuje"}),id=typeof x==="string"?x:x.id;expect([n,app.w.porMancuerna(id)]).toEqual([n,dos]);});
      app.reiniciarMemoria();});
    test("los kg movidos se cuentan igual: lo anotado por las repeticiones, sin doblar por mancuerna ni por lado",app=>{''')])
else:
    cam("app-v53.js",[('''function porMancuerna(id){return (ZONAS[id]||{}).eq==="mancuerna"&&UNA_MANCUERNA.indexOf(id)<0;}''',
'''/* en los de la biblioteca y los propios lo dicen sus pasos o su nombre */
function porMancuerna(id){if((ZONAS[id]||{}).eq!=="mancuerna"||UNA_MANCUERNA.indexOf(id)>=0)return false;const e=EX[id]||{};if(!e.custom)return true;
  const t=(e.name+" "+(e.steps||[]).join(" ")).toLowerCase();return /mancuernas|cada mano/.test(t)||!/una mano|un brazo|goblet|\\bcopa\\b|\\bdisco\\b|pesa rusa|kettlebell|(la|una) mancuerna\\b/.test(t);}''')])
