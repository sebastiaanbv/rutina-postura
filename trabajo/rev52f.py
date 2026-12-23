B="/tmp/claude-0/s/413735087507/scratchpad/wt/v52/tests/"
def cam(p,prs):
    s=open(B+p,encoding="utf8").read()
    for a,b,n in prs:
        assert s.count(a)==n,(p,s.count(a),a[:90]);s=s.replace(a,b)
    open(B+p,"w",encoding="utf8").write(s)
cam("pruebas_estancamiento.js",[('st.forEach(x=>{expect(dicho(app,x.id)).toBe("");expect(nombres(app,x.id)).toContain("Una serie más");});});',
'''const sin=x=>app.ev("sinDolor")(x.id);
      /* la serie de mas, solo donde no hay una molestia anotada: los datos traen de los dos */
      expect([st.some(sin),st.every(sin)]).toEqual([true,false]);
      st.forEach(x=>{const n=nombres(app,x.id);expect(dicho(app,x.id)).toBe("");expect(n.length).toBeGreaterThan(0);expect([x.id,n.indexOf("Una serie más")>=0]).toEqual([x.id,sin(x)]);});});''',1)])
s=open(B+"pruebas_casos.js",encoding="utf8").read()
i=s.index('    test("el bloqueo dice de qué se queja y de qué frase salió');j=s.index("\n    test(",i+10);b=s[i:j]
assert b.count("listo(app,14)")==2
b=b.replace("listo(app,14)","listo(app,14,d=>{delete d.rp_pain;})")
k=b.rindex("});");
b=b[:k]+'''
      /* lo anotado en un registro es aparte: quitar lo dicho no lo borra, y dice cómo subirlo a mano */
      await listo(app,14);f.cola=app.w.__iaFalsa.cola;f.ll=app.w.__iaFalsa.ll;expect(app.$("#entCuida").hidden).toBe(true);expect(await v("súbele")).toMatch(/hay una molestia anotada en lo que trabaja Elevaciones laterales.*lo sube a mano/);'''+b[k:]
s=s[:i]+b+s[j:]
a='async function listo(app,n){const d=CASOS[n].datos();';assert s.count(a)==1
s=s.replace(a,'async function listo(app,n,cambia){const d=CASOS[n].datos();if(cambia)cambia(d);')
open(B+"pruebas_casos.js","w",encoding="utf8").write(s)
