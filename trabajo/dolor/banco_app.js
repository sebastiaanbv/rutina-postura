/* clasifica todos los bancos con la app de verdad (APP), no con copias de las reglas, y reescribe la prueba */
const {R,quiere}=require("./banco.js"),fs=require("fs");process.chdir("/tmp/claude-0/s/413735087507/scratchpad/rev50_notas");const {inicia,datos,falsa}=require("/tmp/claude-0/s/413735087507/scratchpad/rev50_notas/base.js");
(async()=>{const A=await inicia(),p=await A.app(50,datos(A.F));await falsa(p);await p.evaluate(()=>entCarga());
 const todas=[...new Set(Object.values(R).flat())],k=await p.evaluate(l=>l.map(t=>{const s=iaLlano(t);return ENT_URGE.test(s)?"URG":entDuele(t)?"dolor":"-";}),todas),cl=Object.fromEntries(todas.map((t,i)=>[t,k[i]]));await A.fin();
 for(const g in R){const f=R[g].filter(t=>quiere(g).indexOf(cl[t])<0);if(f.length)console.log("✗ "+g+" "+f.length+"/"+R[g].length+": "+f.map(t=>t+" ["+cl[t]+"]").join(" · "));}
 console.log("total",todas.length);fs.writeFileSync("/tmp/claude-0/s/413735087507/scratchpad/dolor/clases.json",JSON.stringify(cl));})();
