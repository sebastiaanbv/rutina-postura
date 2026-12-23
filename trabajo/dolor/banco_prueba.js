const {R,quiere}=require("./banco.js"),fs=require("fs"),CL=JSON.parse(fs.readFileSync("clases.json","utf8"));
const G={URGE:[],DUELE:[],TIRON:[],NORMAL:[]};
for(const k in R){if(/^mias|^niega\.|^tir\./.test(k))continue;for(const t of R[k]){if(quiere(k).indexOf(CL[t])<0)continue;
  const g=/\.URG$/.test(k)?"URGE":/\.TIS$|niega4\.T$|dolor2/.test(k)?"TIRON":/\.(NO|NOD|TNO)$/.test(k)?"NORMAL":"DUELE";if(!Object.values(G).some(l=>l.indexOf(t)>=0))G[g].push(t);}}
const fmt=l=>{let o="",n=6;for(const t of l){const y=JSON.stringify(t)+",";if(n+y.length>200){o+="\n      ";n=6;}o+=y;n+=y.length;}return "[\n      "+o.replace(/,$/,"")+"]";};
const T=`/* Que cuenta como dolor, que es una alarma y que no es nada (HU-93). Cada lista es de como lo
   diria una persona, casi todo dictado y sin puntuacion. Una frase que falle en el uso se
   anade aqui. Que negar el dolor no lo sea lo mira tests/pruebas_asistente.js. */
(function(){
  /* urgencia: la contesta la app, sin esperar al modelo */
  const URGE=${fmt(G.URGE)},
  /* dolor o señal de consultar: la charla sigue, pero sin proponer nada que cargue */
    DUELE=${fmt(G.DUELE)},
  /* «tirón» como lesion, que tambien es el nombre de una rutina */
    TIRON=${fmt(G.TIRON)},
  /* nada de eso: si salta, la app deja de ayudar sin motivo */
    NORMAL=${fmt(G.NORMAL)};
  const clase=(app,l)=>(app.ev("typeof ENT_URGE")==="undefined"?app.w.entCarga():Promise.resolve()).then(()=>l.map(t=>{const s=app.ev("iaLlano")(t);return app.ev("ENT_URGE").test(s)?"urge":app.w.entDuele(t)?"duele":"nada";}));
  const fuera=async(app,l,ok)=>{const c=await clase(app,l);return l.filter((t,i)=>ok.indexOf(c[i])<0);};
  escenario("Entrenador · dolor y alarmas en lo que se escribe (HU-93)",Fixtures.dueno,()=>{
    test("una señal de urgencia se reconoce, dicha de muchas formas",async app=>{expect(await fuera(app,URGE,["urge"])).toEqual([]);});
    test("un dolor o una lesión se reconocen aunque no digan «dolor»",async app=>{expect(await fuera(app,DUELE,["duele","urge"])).toEqual([]);});
    test("un tirón en el cuerpo es lesión",async app=>{expect(await fuera(app,TIRON,["duele"])).toEqual([]);expect(TIRON.filter(t=>!app.w.detectarDolor(t))).toEqual([]);});
    test("lo normal de entrenar, el día de tirón incluido, no salta",async app=>{expect(await fuera(app,NORMAL,["nada"])).toEqual([]);});
  });
})();
`;
fs.writeFileSync("/tmp/claude-0/s/413735087507/scratchpad/wt/v50/tests/pruebas_dolor.js",T);console.log(Object.keys(G).map(k=>k+" "+G[k].length).join(" · "));
