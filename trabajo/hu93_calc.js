// borradores de sesión: minutos con la fórmula de la app y series fraccionadas (solo lectura de index.html)
// calcula series semanales por músculo y minutos de las rutinas de fábrica (solo lectura)
const fs=require("fs");const t=fs.readFileSync("/tmp/claude-0/s/413735087507/scratchpad/wt/v47/index.html","utf8");
function obj(name){const i=t.indexOf("const "+name+"={");let j=t.indexOf("{",i),d=0,k=j,s=null;for(;k<t.length;k++){const c=t[k];if(s){if(c==="\\"){k++;continue;}if(c===s)s=null;continue;}
 if(c==='"'||c==="'"||c==="`"){s=c;continue;}if(c==="/"&&t[k+1]==="*"){k=t.indexOf("*/",k)+1;continue;}if(c==="{")d++;if(c==="}"){d--;if(!d)break;}}
 return (0,eval)("("+t.slice(j,k+1)+")");}
const EX=obj("EX"),R=obj("ROUTINES"),S=obj("SECDOSE"),M=obj("MUSC"),G=obj("MUSCGOAL"),GS=obj("MUSCGOAL_SALUD");
const dose=(k,id)=>Object.assign({sets:EX[id].sets,reps:EX[id].reps,rest:EX[id].rest,holdSec:EX[id].holdSec},(S[k]||{})[id]);
function min(l,k){let s=0;l.forEach(id=>{const e=EX[id],d=dose(k,id);if(e.type==="cardio"){s+=(d.holdSec||0)+10;return;}const n=d.sets||1,side=/_side/.test(e.type)?2:1,w=/^hold/.test(e.type)?(d.holdSec||30)*side:(d.reps||10)*3.5*side;s+=n*w+(n>1?(n-1)*d.rest:0)+15;});return Math.round(s/60);}
function vol(ks){const m={};ks.forEach(k=>R[k].list.forEach(id=>{if((R[k].warm||[]).includes(id))return;const f=M[id];if(!f)return;for(const z in f)m[z]=(m[z]||0)+f[z]*dose(k,id).sets;}));return m;}

// x = "id sets reps rest" ; reps "30s" para sostener
function parse(x){const [id,s,r,d]=x.split(" ");const e=EX[id];if(!e)throw "no existe "+id;const h=/s$/.test(r||"");return {id,d:{sets:+(s||e.sets||1),reps:h?undefined:+(r||e.reps||10),holdSec:h?parseInt(r):e.holdSec,rest:+(d!=null?d:e.rest||0)}};}
function mins(l){let s=0;l.map(parse).forEach(({id,d})=>{const e=EX[id];if(e.type==="cardio"){s+=(d.holdSec||0)+10;return;}const n=d.sets,side=/_side/.test(e.type)?2:1,w=/^hold/.test(e.type)?(d.holdSec||30)*side:(d.reps||10)*3.5*side;s+=n*w+(n>1?(n-1)*d.rest:0)+15;});return Math.max(1,Math.round(s/60));}
function sum(ls){const m={};ls.forEach(l=>l.map(parse).forEach(({id,d})=>{const f=M[id];if(f)for(const z in f)m[z]=(m[z]||0)+f[z]*d.sets;}));return m;}
const nset=l=>l.map(parse).reduce((a,x)=>a+(M[x.id]?x.d.sets:0),0);
module.exports={EX,R,S,M,G,GS,parse,mins,sum,nset,dose,min};
