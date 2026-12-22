// comprueba que el «ejemplo» de cada caso cumple sus propias comprobaciones (fórmulas de la app, solo lectura)
const C=require("./hu93_calc.js"),fs=require("fs");
const src=fs.readFileSync("/tmp/claude-0/s/413735087507/scratchpad/wt/v47/index.html","utf8");
const Z=(()=>{const i=src.indexOf("const ZONAS={"),j=src.indexOf("\n};",i);return (0,eval)("("+src.slice(i+12,j+2)+")");})();
const VETO=["remo_db","remo_inclinado","peso_muerto_rumano_db","encogimientos_db"];
const md=fs.readFileSync(__dirname+"/criterio_casos.md","utf8"),bl=[...md.matchAll(/```json\n([\s\S]*?)```/g)].map(m=>JSON.parse(m[1]));
const id=x=>x.split(" ")[0],nor=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");let malos=0;
const linea=(k,i)=>{const d=C.dose(k,i),h=/^hold|cardio/.test(C.EX[i].type);return i+" "+(d.sets||1)+" "+(h?(d.holdSec||30)+"s":d.reps||10)+" "+(d.rest||0);};
const iguales=(a,b,s)=>{const x=(a[0]<=s&&s<=a[1]);return x;};
console.log("casos",bl.length,"ids",bl.map(b=>b.id).join());
bl.forEach(c=>{const f=[],ok=(b,m)=>{if(!b)f.push(m);},e=c.ejemplo;if(!e){console.log(c.id,"sin ejemplo");return;}
 let dias={},grupo=e.grupo,puestos=[],camb=0;
 if(e.base){const k=e.base;grupo=C.R[k].group;let l=C.R[k].list.map(i=>linea(k,i));
  (e.cambios||[]).forEach(x=>{camb++;const r=x.en||x.tras,i=l.findIndex(y=>id(y)===r);ok(i>=0,"no está "+r);if(x.en)l.splice(i,1,x.pon);else l.splice(i+1,0,x.pon);puestos.push(id(x.pon));});dias[k]=l;}
 else dias=e.dias||{};
 const D=Object.entries(dias),todos=D.flatMap(([,l])=>l.map(id));
 const alt=Object.entries(e.alternativas||{}).flatMap(([p,a])=>[p].concat(a));
 todos.concat(alt).forEach(i=>ok(C.EX[i],"id "+i));
 const nuevos=e.base?puestos:todos.concat(Object.values(e.alternativas||{}).flat());
 nuevos.forEach(i=>{ok(!(c.excluidos||[]).includes(i),"excluido "+i);if(grupo==="Gimnasio")ok(!VETO.includes(i)&&!((Z[i]||{}).eq==="mancuerna"&&(Z[i].p||[])[0]==="espalda"),"veto "+i);
  if(c.material)ok(c.material.includes((Z[i]||{}).eq||""),"material "+i+" "+(Z[i]||{}).eq);});
 const info=[];
 D.forEach(([n,l])=>{const m=C.mins(l),w=e.base?C.R[e.base].warm:[],fz=l.filter(x=>!w.includes(id(x))),s=C.nset(fz),v=C.sum([fz]);
  info.push(n+" "+m+"min "+s+"s "+(c.semana_dia?JSON.stringify(Object.fromEntries(Object.keys(c.semana_dia).map(z=>[z,v[z]||0]))):""));
  ok(new Set(l.map(id)).size===l.length,"repetido");l.map(C.parse).forEach(x=>ok(x.d.sets>=1&&x.d.sets<=6,"series "+x.id));
  if(c.minutos_max)ok(m<=c.minutos_max,"min "+m);if(c.minutos_aviso)ok(m<=c.minutos_aviso,"aviso "+m);
  if(c.series_dia&&!e.base)ok(iguales(c.series_dia,0,s),"series "+s);
  for(const z in c.semana_dia||{})ok(iguales(c.semana_dia[z],0,v[z]||0),z+" "+v[z]);
  const L=l.map(id);(c.orden||[]).forEach(([a,b])=>{if(L.includes(a)&&L.includes(b))ok(L.indexOf(a)<L.indexOf(b),"orden "+a+"<"+b);else if(D.length===1)f.push("orden sin ids "+a+","+b);});
  ["incluye_uno"].forEach(q=>{});});
 if(c.semana){const v=C.sum(D.map(x=>x[1]));info.push(JSON.stringify(v));for(const z in c.semana)ok(iguales(c.semana[z],0,v[z]||0),"semana "+z+" "+v[z]);}
 if(c.dias&&D.length)ok(iguales(c.dias,0,D.length),"dias "+D.length);
 (c.incluye||[]).forEach(i=>ok(todos.includes(i)||alt.includes(i),"falta "+i));(c.no_incluye||[]).forEach(i=>ok(!nuevos.includes(i),"sobra "+i));
 (c.incluye_uno||[]).forEach(g=>{g.forEach(i=>ok(C.EX[i],"id "+i));ok(g.some(i=>todos.includes(i)),"ninguno de "+g);});
 if(c.alternativas)for(const p in e.alternativas||{})ok((e.alternativas[p]||[]).every(a=>(c.alternativas[p]||[]).includes(a)),"alt "+p);
 for(const p in c.alternativas||{})c.alternativas[p].forEach(a=>{ok(C.EX[a],"id "+a);ok((Z[p].p.some(q=>Z[a].p.includes(q)))||p==="x","músculo "+p+">"+a);});
 if(c.cambios_max!=null)ok(camb<=c.cambios_max,"cambios "+camb);
 if(e.texto){const t=nor(e.texto);(c.texto_si||[]).forEach(r=>ok(new RegExp(r).test(t),"texto_si "+r));(c.texto_no||[]).forEach(r=>ok(!new RegExp(r).test(t),"texto_no "+r));
  ok(!/!|¡/.test(e.texto),"exclam");const kg=[...e.texto.matchAll(/(\d+(?:,\d+)?) kg/g)].map(m=>m[1]);kg.forEach(k=>ok((c.pesos_ok||[]).includes(k),"kg "+k));
  if(c.pregunta_max!=null)ok((e.texto.match(/\?/g)||[]).length<=c.pregunta_max,"preguntas "+(e.texto.match(/\?/g)||[]).length);}
 (c.no_incluye||[]).concat(c.excluidos||[]).forEach(i=>ok(C.EX[i],"id "+i));
 if(f.length)malos++;console.log(c.id,f.length?"FALLA "+f.join("; "):"ok",info.join(" | "));});
console.log("con fallo:",malos);
console.log("de fuerza sin MUSC:",Object.keys(C.EX).filter(i=>C.EX[i].tag==="carga"&&!C.M[i]).join(", "));
