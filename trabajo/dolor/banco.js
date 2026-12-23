const fs=require("fs"),vm=require("vm"),S="/tmp/claude-0/s/413735087507/scratchpad/";const h=fs.readFileSync(S+"wt/v50/index.html","utf8"),l=h.split("\n"),e=fs.readFileSync(S+"wt/v50/entrenador.js","utf8").split("\n");
const coge=(l,a)=>{const i=l.findIndex(x=>x.startsWith(a));let j=i;while(!/;\s*$/.test(l[j]))j++;return l.slice(i,j+1).join("\n");};
const c=vm.createContext({console});const zt=l.find(x=>x.startsWith("const IA_ZONA_TIRON=")).replace("const","var").replace(/,$/,";");
vm.runInContext(coge(l,"const IA_DOLOR=").replace("const","var")+"\n"+zt+"\n"+["regla","dano","tiron","alarma"].map(f=>fs.readFileSync(f+".js","utf8")).join("\n")+"\n"+coge(e,"const ENT_ZONAS=").replace("const","var")+`
var iaLlano=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"");
function duele(q){return IA_DOLOR.some(r=>q.indexOf(r)>=0)||IA_DANO.test(q);}
function det(t){const s=iaLlano(t);return duele(iaSinNegar(s))||IA_TIRON.test(s.replace(IA_TIRON_ES,"$1$2$3$4$5"));}
function clase(t){const s=iaLlano(t);if(ENT_URGE.test(s))return "URG";if(ENT_CONSULTA.test(s)||det(t))return "dolor";return "-";}`,c);
const R={};for(const f of fs.readdirSync(S+"rev50_notas").filter(x=>/^(niega\d?|dolor\d?|tir)\.js$/.test(x))){const t=fs.readFileSync(S+"rev50_notas/"+f,"utf8");for(const m of t.matchAll(/\b([A-Z]{1,3})=(\[(?:"[^"]*",?)+\])/g))R[f.replace(".js","")+"."+m[1]]=eval(m[2]);if(f==="dolor2.js")R["dolor2.X"]=eval(t.match(/evaluate\(\(\)=>(\[.*?\])\.map/)[1]);}
const p=fs.readFileSync(S+"wt/v50/tests/pruebas_asistente.js","utf8"),q=p.slice(p.indexOf("negar un dolor no es"));R["mias.NO"]=eval(q.match(/const NO=(\[[\s\S]*?\]);/)[1]);R["mias.SI"]=eval(q.match(/const SI=(\[[\s\S]*?\]);/)[1]);
if(fs.existsSync("nuevas.json"))Object.assign(R,JSON.parse(fs.readFileSync("nuevas.json","utf8")));
const quiere=k=>/\.(URG|U)$/.test(k)?["URG"]:/\.(NO|NOD|TNO)$/.test(k)?["-"]:["dolor","URG"];
module.exports={R,c,quiere};if(require.main===module)for(const k in R){const f=R[k].filter(t=>quiere(k).indexOf(c.clase(t))<0);console.log((f.length?"✗ ":"✓ ")+k+" "+f.length+"/"+R[k].length+(f.length?": "+f.map(t=>t+" ["+c.clase(t)+"]").join(" · "):""));}
