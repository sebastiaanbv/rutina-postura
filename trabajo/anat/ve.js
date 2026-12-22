const fs=require("fs"),{chromium}=require("playwright");const A=JSON.parse(fs.readFileSync("anat.json"));
const T={claro:{bg:"#f1f4f8",sil:"#dfe5ec",mus:"#b9c4d1",hi:"#2563eb",he:"#8fb0f3"},oscuro:{bg:"#101827",sil:"#1b2637",mus:"#33445a",hi:"#60a5fa",he:"#35608f"}};
const cu=(o,p,s,t,h)=>{const R=o.r,c=T[t];return `<svg viewBox="0 0 ${o.b}" height="${h}" style="margin:8px;background:${c.bg};border-radius:12px"><path d="${o.c}" fill="${c.sil}"/>`.replace(/viewBox="0 0 (\d+),(\d+)"/,'viewBox="0 0 $1 $2"')+
 Object.entries(R).map(([k,d])=>`<path d="${d}" fill="${p.includes(k)?c.hi:s.includes(k)?c.he:c.mus}"/>`).join("")+Object.entries(o.s||{}).filter(([k])=>p.includes(k)||s.includes(k)).map(([k,d])=>`<path d="${d}" fill="${c.hi}" fill-opacity="${p.includes(k)?.92:.5}"/>`).join("")+"</svg>";};
module.exports={A,cu,T};
if(require.main===module)(async()=>{let h="<body style='margin:0;background:#888'>";
 for(const t of ["claro","oscuro"]){h+="<div>";const b=A.p.l;for(const [p,s] of [[[],[]],[["cervical_post"],["cervical_ant"]],[["cervical_lat"],["trapecio_sup"]],[["elevador"],[]],[["mandibula"],["platisma"]],[["platisma"],[]],[["lengua"],[]],[["rostro"],["mandibula"]]])h+=cu(b,p,s,t,300);h+="</div>";}
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:2200,height:660}});await p.setContent(h);await p.screenshot({path:"busto.png"});
 h="<body style='margin:0;background:#888'>";for(const t of ["claro","oscuro"]){h+="<div>";for(const s of ["h","m"]){h+=cu(A[s].f,["pecho","flexor_cadera"],["delt_anterior","triceps"],t,560)+cu(A[s].f,["delt_lateral","aductores"],["core"],t,560)+cu(A[s].e,["espalda","gluteo"],["isquios","delt_posterior"],t,560);}h+="</div>";}
 await p.setViewportSize({width:2100,height:1180});await p.setContent(h);await p.screenshot({path:"cuerpos.png"});await b.close();})();
