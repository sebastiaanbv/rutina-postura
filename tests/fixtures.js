/* Datos de ejemplo con la forma EXACTA de las claves rp_* de index.html.
   Las fechas salen de "hoy" para que racha, semana, adherencia y graficas
   tengan siempre datos vivos, y todo es determinista (sin Math.random).

   Formas (ver index.html):
   rp_logs     {exId:[{date:"AAAA-MM-DD",sets:[{w,reps,t,rir?,a?}],k:rutina,t:selloInicio,checked?,note?}]}
               a (HU-104): kilos de ayuda en las dominadas asistidas, con w en 0. 0 es sin ayuda; sin a, sin anotar
   rp_history  [{key,name,iso,day,date:"dd/mm/aaaa",time:"HH:MM",sets,vol,exDone,exTotal,dur,ids,pr?}] (nuevo primero)
               exBase,exBaseDone los principales de ese dia y los hechos (v38); serBase,serBaseDone sus
               series, las que tocaban y las hechas (HU-121). Los juegos de datos no los traen
   rp_session  {v:1,key,date,startedAt,lastAt,stepi,src,log:{exId:[{w,reps,t}]},pr?,notes?:{exId:texto},
               saltados?:[exId],repaso?:[exId]} (las dos listas, v36; los juegos
               de datos no las traen, como una sesion de v35)
               swapHoy?:{original:el de hoy},cambiados?:{exId:original},
               order?:[exId] el orden de hoy,dosis?:{exId:series} las de hoy (v40)
               recorte?:{min:45|30|20,quitar:[original],series:{exId:n},cardioMin?:3|4|5}
               la version corta de hoy (HU-47); en rp_history, recorte:min. Los
               juegos de datos no la traen, como un telefono de v35
               pr = [{id,w,reps,lvl,i,kind}]; los de v35 no traen i ni kind
   rp_prefs    {goal:"masa"|"salud",pesosDB:[kg],chartMetric,keepAwake,restNotify,
               material:"gimnasio"|"casa"} (material, v37: lo elige la primera vez;
               los juegos de datos no lo traen, como un telefono de v36),
               grupos:["Postura"|"Cuello y rostro"|"Gimnasio"|"Casa"] (v39) los que
               se ven; sin el campo, todos, como en los juegos de datos;
               equipo:[clave de EQ] los aparatos que tienes; sin el campo, todos,
               como en los juegos de datos;
               sound:"todo"|"vibra"|"nada" (HU-31); sin el campo, suena y vibra;
               mediasNo:{rutina:"AAAA-MM-DD"} (HU-129) las que casi siempre quedan a medias y
               no se quisieron acortar. Los juegos de datos no lo traen;
               weekRecap:"AAAA-MM-DD" (v42) el lunes de la ultima semana cuyo
               resumen se cerro con la X. Los juegos de datos no lo traen
               chartRange:"3m"|"1a"|"todo" (HU-48) el periodo de las curvas; sin el
               campo, 3m. Los juegos de datos no lo traen
   rp_plan     [7 x rutina|"rest"|null], lunes primero; desde v42 tambien
               "next:gym"|"next:casa" (los juegos de datos no lo traen)
   rp_custom   {u_xxx:{name,type,sets,reps|holdSec,rest,load,bw?:true,zona,eq,steps}}
   rp_extras   {rutina:[exId]}   rp_swaps {rutina:{original:alterno}}   rp_doses {rutina:{exId:{sets,reps,holdSec,rest}}}
   rp_rutinas  {v:1,r:{clave:{name,desc,group,list,warm,alt:{puesto:[exId]},de,propia,del}}} (HU-86; solo lo que se cambió de cada una, o entera si es propia «r_…»)
   rp_excluidos {exId:{date,motivo:"gusto"|"molestia"|"material"|"perfil"}} (v41)
               los que no haces. Los juegos de datos no la traen, como un
               telefono de v40; rp_prefs.evitar:[exId] es la misma lista, de antes
   rp_deload   {from:fecha,to:fecha,hist:[{from,to}]} (v43) la semana de descarga: la
               de ahora o la ultima, y las anteriores. Los juegos de datos no la traen
   rp_reset    {exId:{accion:"bajar"|"serie"|"cambiar",date,w?,a?,t?}} (v43) lo elegido en
               «Estancado». «serie» deja en rp_doses until (fecha) y antes (series
               que habia). Los juegos de datos no traen ni una cosa ni la otra
   rp_checks   {fecha:{rutina:{exId:true}}}   rp_logged {fecha:{rutina:{exId:1}}}
   rp_pain     {exId:[fechas]}   rp_notes {exId:"texto"}
   rp_inc      {exId:kg} (v36) salto de placa de cada maquina. Los juegos de
               datos no lo traen, como un telefono de v35.
   rp_bw       [{date,kg}]   rp_medidas [{date,cintura,brazo,pecho,muslo,cadera}]
   rp_act      [{date,tipo,min,int?:"intensa",t}] (v39) actividades fuera de la app.
               Los juegos de datos no la traen, como un telefono de v38.
   rp_streak   {count,best,last,total}   rp_weekgoal {lunes:meta}   rp_rem {enabled,times,mode}
   rp_theme    "auto"|"light"|"dark"   rp_lastexport "AAAA-MM-DD"
   rp_corrupto_<clave>  "texto" (HU-60) lo que habia en esa clave y no se pudo leer entero,
               tal cual. rp_session_huerfana [rp_session] las que no se dejaron
               guardar. Los juegos de datos no traen ni una cosa ni la otra
   rp_hoy      {date,key} (Sprint 3) la rutina elegida solo para ese dia. Los juegos
               de datos no lo traen, como un telefono de antes.
   rp_planes   [["AAAA-MM-DD",los siete dias de rp_plan|null],...] (HU-133) que plan habia desde
               cada fecha; null, no se sabe. Lo pone el arranque y cada cambio de rp_plan
   rp_semana   {"AAAA-MM-DD":lo que iria en rp_plan} (HU-96) lo que toca en esa fecha,
               solo esa vez. Los juegos de datos no lo traen
   rp_schema   n (v36). Los juegos de datos no lo traen, como un telefono de
               v35: la app lo escribe al arrancar. */
var Fixtures=(function(){
  "use strict";
  const DIAS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
  const p2=n=>String(n).padStart(2,"0");
  function ds(d){return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());}
  /* AAAA-MM-DD de hace n dias (0 = hoy) */
  function fecha(n){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return ds(d);}
  /* un instante concreto de hace n dias, en hora local */
  function momento(n,h,m){const d=new Date();d.setDate(d.getDate()-n);d.setHours(h,m||0,0,0);return d;}
  /* inicio (ms) de una sesion de hoy que empezo hace min minutos: nunca antes
     de las 00:00 de hoy. Entre las 00:00 y las 00:min, ahora-min cae en ayer,
     y una sesion con date de hoy que empezo ayer no la escribe nunca la app */
  function inicio(min){return Math.max(momento(0,0,0).getTime(),Date.now()-min*60000);}
  /* entrada de rp_history igual a la que escribe recordSession */
  function entrada(key,nombre,d,sum){const e={key:key,name:nombre,iso:d.toISOString(),day:DIAS[d.getDay()],
      date:p2(d.getDate())+"/"+p2(d.getMonth()+1)+"/"+d.getFullYear(),time:p2(d.getHours())+":"+p2(d.getMinutes())};
    if(sum){e.sets=sum.sets;e.vol=sum.vol;e.exDone=sum.exDone;e.exTotal=sum.exTotal;e.dur=sum.dur;e.ids=sum.ids;}
    return e;}
  /* registra una sesion: series en rp_logs (y vistos de calentamiento) y su
     entrada en el historial. plan = [[exId,kg,series,reps(,rir)]] */
  function sesion(D,key,nombre,n,plan,vistos,exTotal){
    const d=momento(n,18,30),t=d.getTime(),dia=ds(d);let sets=0,vol=0;const ids=[];
    (vistos||[]).forEach(id=>{(D.rp_logs[id]=D.rp_logs[id]||[]).push({date:dia,sets:[],k:key,t:t,checked:true});ids.push(id);});
    plan.forEach(([id,kg,ns,reps,rir],i)=>{const st=[];
      for(let s=0;s<ns;s++){const x={w:kg,reps:Math.max(1,reps-(s>=2?1:0)),t:t+(i*6+s)*150000};
        if(rir!=null&&s===ns-1)x.rir=rir;st.push(x);sets++;vol+=x.w*x.reps;}
      (D.rp_logs[id]=D.rp_logs[id]||[]).push({date:dia,sets:st,k:key,t:t});ids.push(id);});
    D.rp_history.push(entrada(key,nombre,d,{sets:sets,vol:Math.round(vol),exDone:ids.length,
      exTotal:exTotal||ids.length,dur:45+(n%4)*5,ids:ids}));
    (D.rp_logged[dia]=D.rp_logged[dia]||{})[key]=Object.fromEntries(ids.map(id=>[id,1]));
    return dia;}
  function cerrar(D){
    D.rp_history.reverse();   /* la app guarda el mas nuevo primero */
    const dias=[...new Set(D.rp_history.map(h=>{const p=h.date.split("/");return p[2]+"-"+p[1]+"-"+p[0];}))].sort();
    D.rp_streak={count:0,best:3,last:dias[dias.length-1]||null,total:D.rp_history.length};
    const keep={};Object.keys(D.rp_logged).sort().slice(-14).forEach(k=>keep[k]=D.rp_logged[k]);D.rp_logged=keep;
    return D;}

  /* ---- el dueño: gimnasio, objetivo masa, seis semanas ---- */
  function dueno(){
    const D={rp_logs:{},rp_history:[],rp_logged:{}};
    let ultimoHombro=null;
    for(let n=42;n>=1;n--){const d=momento(n,18,30),dow=d.getDay(),sem=Math.floor((42-n)/7),
        sube=Math.floor(sem/2),r=sem%3;
      if(dow===1)ultimoHombro=sesion(D,"gym_empuje","Empuje",n,[
          ["press_banca_db",26+2.5*sube,4,8+r,2],["fondos_paralelas",0,3,10+r],
          ["press_hombro_db",14+2*sube,3,9+r,1],["elevaciones_laterales",8,3,14+r],
          ["extension_triceps_polea",25+2.5*sube,3,13+r],["remo_maquina",50+2.5*sube,3,10]],
        ["caminadora","circulos_brazos","wall_angels"],14);
      else if(dow===3)sesion(D,"gym_tiron","Tirón",n,[
          ["jalon_pecho",50+2.5*sube,4,9+r,2],["remo_maquina",55+2.5*sube,5,10],
          ["curl_barra",20+2*sube,3,9+r],["pec_deck",40,3,12],["u_l8k2x1",30+2.5*sube,3,10]],
        ["caminadora","gato_camello_pie"],17);
      else if(dow===5)sesion(D,"gym_pierna","Pierna",n,[
          ["hack_squat",60+5*sube,4,7+r,1],["prensa_inclinada",120+10*sube,3,10+r],
          ["curl_femoral",35+2.5*sube,3,11+r],["extension_cuadriceps",40+2.5*sube,3,11+r]],
        ["caminadora","sentadilla_aire"],16);
      else if(dow===2)sesion(D,"postura_movilidad","Postura — Movilidad",n,[],
        ["gato_camello","wall_angels","chin_tuck","bird_dog"],9);}
    const bw=[];for(let i=27;i>=0;i--)bw.push({date:fecha(i),kg:Math.round((72+0.035*(27-i)+((i*7)%5-2)*0.15)*10)/10});
    Object.assign(D,{
      rp_prefs:{goal:"masa",chartMetric:"e1rm",keepAwake:true},
      rp_plan:["gym_empuje","postura_movilidad","gym_tiron",null,"gym_pierna","rest","rest"],
      rp_custom:{u_l8k2x1:{name:"Remo en T",type:"reps",sets:3,rest:90,load:true,zona:"espalda",eq:"barra",
        steps:["Pecho apoyado","Tira con los codos"],reps:10}},
      rp_extras:{gym_tiron:["u_l8k2x1","curl_concentrado"]},
      rp_swaps:{gym_empuje:{cruce_poleas:"aperturas_db"}},
      rp_doses:{gym_empuje:{elevaciones_laterales:{sets:3}}},
      /* molestia el dia del ultimo press de hombro: su progresion queda congelada */
      rp_pain:{press_hombro_db:[ultimoHombro]},
      rp_notes:{press_banca_db:"Banco en la muesca 3, agarre neutro",hack_squat:"Pies a media plataforma"},
      rp_bw:bw,
      rp_medidas:[{date:fecha(40),brazo:36,cintura:82,pecho:100},{date:fecha(26),brazo:36.4,cintura:82.3,pecho:100.5},
        {date:fecha(12),brazo:36.9,cintura:82.5,pecho:101.2,muslo:57}],
      rp_checks:{},rp_weekgoal:{},
      rp_rem:{enabled:false,times:["07:00","19:00"]},
      rp_theme:"dark",
      rp_lastexport:fecha(20)});
    return cerrar(D);}

  /* ---- la madre: casa, objetivo salud, mancuernas de 1, 2 y 3 kg ---- */
  function madre(){
    const D={rp_logs:{},rp_history:[],rp_logged:{}};
    for(let n=35;n>=1;n--){const dow=momento(n,9,0).getDay(),r=Math.floor((35-n)/14);
      if(dow===1)sesion(D,"salud_fuerza_a","Casa — Fuerza A",n,[
          ["sentadilla_silla",0,2,10+r],["zancada_estatica",0,2,8+r],["flexiones_pared",0,2,10+r],
          ["press_hombro_db",2,2,10+r,2],["abduccion_banda",0,2,12]],
        ["marcha_sitio","gato_camello"],12);
      else if(dow===3)sesion(D,"salud_fuerza_b","Casa — Fuerza B",n,[
          ["remo_banda",0,2,12],["peso_muerto_rumano_db",3,2,10+r],["remo_db",2,2,10+r,2],["elevaciones_laterales",1,2,12+r]],
        ["marcha_sitio","gato_camello"],12);
      else if(dow===5)sesion(D,"salud_equilibrio","Casa — Equilibrio",n,[],
        ["marcha_sitio","equilibrio_unipodal","sentadilla_silla","flexiones_pared","dead_bug"],13);}
    const bw=[];for(let i=27;i>=0;i--)if(i%2===0)bw.push({date:fecha(i),kg:Math.round((64.2-((i*3)%4)*0.1)*10)/10});
    /* a las 10 y no a las 9: el reloj de las pruebas sale de las 12:00 y avanza, y
       a las 3 h de la ultima serie la tarjeta pasa a «Sin cerrar» (HU-34) */
    const ini=Math.min(momento(0,10,0).getTime(),inicio(20));
    Object.assign(D,{
      rp_prefs:{goal:"salud",pesosDB:[1,2,3]},
      rp_plan:["salud_fuerza_a",null,"salud_fuerza_b",null,"salud_equilibrio",null,"rest"],
      rp_bw:bw,
      rp_medidas:[{date:fecha(30),cintura:92,cadera:101},{date:fecha(16),cintura:91.5,cadera:100.6},{date:fecha(2),cintura:91,cadera:100.4}],
      rp_notes:{peso_muerto_rumano_db:"Mancuerna de 3 kg en cada mano"},
      /* sesion de hoy a medias: la tarjeta de Inicio tiene que decir "En curso" */
      rp_session:{v:1,key:"salud_fuerza_b",date:fecha(0),startedAt:ini,lastAt:ini+60000,stepi:6,src:"guided",
        log:{remo_db:[{w:2,reps:12,t:ini+30000}]}},
      rp_checks:{[fecha(0)]:{salud_fuerza_b:{marcha_sitio:true,gato_camello:true}}},
      rp_rem:{enabled:true,times:["08:00"]},
      rp_theme:"light",
      rp_lastexport:fecha(3)});
    return cerrar(D);}

  /* ---- dos años de gimnasio: para medir Progreso con un historial largo ----
     El mismo programa de dueno() durante 104 semanas. La carga va en bloques
     de 12 semanas contados desde hoy hacia atras: cada uno empieza por debajo
     del anterior (descarga) y acaba por encima, asi que el ultimo deja records
     recientes. El curl se queda en 32 kg casi todo el segundo año y el radar
     de estancamiento tiene algo que decir. Movilidad los martes y, ademas, el
     dia 1 de cada mes: el resumen del mes compara el 1-hoy de este mes con el
     del anterior, y asi siempre tiene sesiones, sea el dia que sea (tambien un
     dia 1). Pesajes seis dias de cada siete y medidas cada tres semanas. */
  function dosAnos(){
    const D={rp_logs:{},rp_history:[],rp_logged:{}},N=728;
    for(let n=N;n>=1;n--){const d=momento(n,18,30),dow=d.getDay(),q=Math.floor((n-1)/7),
        sube=8-Math.floor(q/12)+Math.floor((11-q%12)/4),r=2-q%3;
      if(dow===1)sesion(D,"gym_empuje","Empuje",n,[
          ["press_banca_db",26+2.5*sube,4,8+r,2],["fondos_paralelas",0,3,10+r],
          ["press_hombro_db",14+2*sube,3,9+r,1],["elevaciones_laterales",8+sube%3,3,14+r],
          ["extension_triceps_polea",25+2.5*sube,3,13+r],["remo_maquina",50+2.5*sube,3,10]],
        ["caminadora","circulos_brazos","wall_angels"],14);
      else if(dow===3)sesion(D,"gym_tiron","Tirón",n,[
          ["jalon_pecho",50+2.5*sube,4,9+r,2],["remo_maquina",55+2.5*sube,5,10],
          ["curl_barra",20+2*Math.min(sube,6),3,9+r],["pec_deck",40+2.5*(sube%4),3,12]],
        ["caminadora","gato_camello_pie"],17);
      else if(dow===5)sesion(D,"gym_pierna","Pierna",n,[
          ["hack_squat",60+5*sube,4,7+r,1],["prensa_inclinada",120+10*sube,3,10+r],
          ["curl_femoral",35+2.5*sube,3,11+r],["extension_cuadriceps",40+2.5*sube,3,11+r]],
        ["caminadora","sentadilla_aire"],16);
      else if(dow===2||d.getDate()===1)sesion(D,"postura_movilidad","Postura — Movilidad",n,[],
        ["gato_camello","wall_angels","chin_tuck","bird_dog"],9);}
    const bw=[],med=[];
    for(let i=N;i>=0;i--){const x=N-i;
      if(i%7!==3)bw.push({date:fecha(i),kg:Math.round((70+0.006*x+((i*7)%5-2)*0.15)*10)/10});
      if(i%21===0)med.push({date:fecha(i),brazo:Math.round((35+0.004*x)*10)/10,cintura:Math.round((81+0.002*x)*10)/10,pecho:Math.round((99+0.005*x)*10)/10});}
    Object.assign(D,{
      rp_prefs:{goal:"masa",chartMetric:"e1rm"},
      rp_plan:["gym_empuje","postura_movilidad","gym_tiron",null,"gym_pierna","rest","rest"],
      rp_bw:bw,rp_medidas:med,rp_checks:{},rp_weekgoal:{},
      rp_theme:"dark",rp_lastexport:fecha(5)});
    return cerrar(D);}

  /* ---- una sesion de ayer que nunca se cerro ---- */
  function sinCerrar(){const ini=momento(1,19,0).getTime();
    return {rp_history:[],rp_logs:{},
      rp_session:{v:1,key:"gym_empuje",date:fecha(1),startedAt:ini,lastAt:ini+1800000,stepi:7,src:"guided",
        log:{press_banca_db:[{w:30,reps:8,t:ini+600000},{w:30,reps:7,t:ini+780000}]}},
      rp_checks:{[fecha(1)]:{gym_empuje:{caminadora:true}}}};}

  /* ---- semanas que cruzan cambios de hora: fechas FIJAS, no desde hoy ----
     Fuerza lunes, miercoles y viernes a las 12:00 UTC, que es el mismo dia en
     cualquier zona entre UTC-11 y UTC+11:
     - ocho semanas seguidas, del lunes 2 de marzo al domingo 26 de abril de
       2026, que cruzan el cambio de hora de EE. UU. (8 mar), el de Europa
       (29 mar) y el de Chile y Australia (5 abr);
     - tres del 12 de octubre al 1 de noviembre, que cruzan el de Europa (25 oct);
     - la del 2 de noviembre, tras el de EE. UU. (1 nov), con lunes y miercoles.
     Con el reloj en el miercoles 4 de noviembre de 2026 (app.enZona): racha 3,
     las de octubre (la semana en curso va 2 de 3), y mejor 8. */
  function cambioHora(){const D={rp_history:[],rp_logs:{}};
    const RUT=[["gym_empuje","Empuje"],["gym_tiron","Tirón"],["gym_pierna","Pierna"]];
    function semana(a,m,d,n){for(let i=0;i<(n||3);i++){const x=new Date(Date.UTC(a,m-1,d+2*i,12,0));
      D.rp_history.push({key:RUT[i][0],name:RUT[i][1],iso:x.toISOString(),day:DIAS[x.getUTCDay()],
        date:p2(x.getUTCDate())+"/"+p2(x.getUTCMonth()+1)+"/"+x.getUTCFullYear(),time:"12:00",
        sets:12,vol:3000,exDone:6,exTotal:6,dur:60,ids:[]});}}
    for(let i=0;i<8;i++)semana(2026,3,2+7*i);
    [12,19,26].forEach(d=>semana(2026,10,d));
    semana(2026,11,2,2);
    D.rp_history.reverse();   /* el mas nuevo primero */
    return Object.assign(D,{rp_prefs:{goal:"masa"},
      rp_plan:["gym_empuje",null,"gym_tiron",null,"gym_pierna","rest","rest"],
      rp_weekgoal:{},rp_streak:{count:1,best:3,last:"2026-11-04",total:D.rp_history.length}});}

  /* ---- dueno() con Empuje a medias hoy (HU-63): 3 de 14, dos de
     calentamiento con visto y el press con sus tres series ---- */
  function aMedias(){const D=dueno(),ini=inicio(25);
    D.rp_session={v:1,key:"gym_empuje",date:fecha(0),startedAt:ini,lastAt:ini+1200000,stepi:0,src:"guided",
      log:{press_banca_db:[{w:30,reps:8,t:ini+600000},{w:30,reps:8,t:ini+800000},{w:30,reps:7,t:ini+1000000}]}};
    D.rp_checks={[fecha(0)]:{gym_empuje:{caminadora:true,circulos_brazos:true,press_banca_db:true}}};
    return D;}

  /* cualquier juego con lo de hoy puesto, caiga en el dia de la semana que
     caiga (HU-64): sin sesion abierta, plan (rutina, "rest" o null) en el dia
     de hoy del riel y, con hecha:[key,nombre], una rutina ya terminada hoy */
  function conHoy(D,o){delete D.rp_session;delete D.rp_checks;
    if("plan" in o){D.rp_plan=(D.rp_plan||[null,null,null,null,null,null,null]).slice();D.rp_plan[(new Date().getDay()+6)%7]=o.plan;}
    if(o.hecha)D.rp_history.unshift(entrada(o.hecha[0],o.hecha[1],new Date(inicio(40)),{sets:0,vol:0,exDone:5,exTotal:5,dur:30,ids:[]}));
    return D;}

  /* el mismo juego con el programa del gimnasio de antes de HU-144 (variantes.js) */
  const largo=s=>()=>Object.assign({},typeof s==="function"?s():s,{__largo:true});

  /* y con 25 de la app sin su dibujo, como estaban antes de HU-142 */
  const sinDibujo=s=>()=>Object.assign({},typeof s==="function"?s():s,{__sinDibujo:true});

  return {vacio:()=>({}),largo:largo,sinDibujo:sinDibujo,conHoy:conHoy,dueno:dueno,madre:madre,dosAnos:dosAnos,sinCerrar:sinCerrar,cambioHora:cambioHora,
    aMedias:aMedias,fecha:fecha,momento:momento,inicio:inicio,ds:ds};
})();
