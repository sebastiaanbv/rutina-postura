const sp=require("./np/node_modules/svgpath");
for(const f of ["bodyFront","bodyBack","bodyFemaleFront","bodyFemaleBack"]){const m=require("./rn/package/dist/assets/"+f+".js"),k=Object.keys(m).find(x=>Array.isArray(m[x]));
 let a=0,b=0,c=0,n=0;for(const p of m[k])for(const l of Object.values(p.path||{}))for(const d of [].concat(l)){a+=d.length;n++;b+=sp(d).rel().round(1).toString().length;c+=sp(d).rel().round(0).toString().length;}
 console.log(f,"trazos",n,"bytes",a,"1 dec",b,"0 dec",c);}
