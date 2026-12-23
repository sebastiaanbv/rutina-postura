/* Biblioteca de ejercicios (HU-85): 384, uno por dibujo de figs/. La carga
   bibCarga() de app-<version>.js, y solo cuando se busca uno para agregar.
   window.BIB = [{s:slug de la figura, n:nombre, al:[otros nombres], p:[musculos
   principales], s2:[secundarios], eq:aparato (clave de EQ, "" sin aparato),
   mat:lo que hace falta y no esta en EQ, pat:patron de movimiento, t:type de EX,
   load:lleva kilos, bw:cuenta el peso corporal, sets, reps o holdSec, rest,
   pasos:[2 a 4 frases], dif:1 facil · 2 pide tecnica · 3 avanzado,
   yaEs:id de EX si la app ya lo trae,
   antes:como se llamaba (HU-95): quien lo agrego entonces lo tiene con ese nombre}].
   Los nombres y los pasos siguen a lo que enseña el DIBUJO, que en unos cuantos no
   es lo que dice su nombre en ingles (el slug): se escribieron mirando cada uno. */
window.BIB=(function(){
/* series, repeticiones y descanso de partida de cada patron. s: segundos */
const DOSIS={empuje_h:[3,10,120],empuje_v:[3,10,120],traccion_h:[3,10,120],traccion_v:[3,10,120],rodilla:[3,10,150],cadera:[3,10,150],
  zancada:[3,10,90],aisla_pecho:[3,12,60],aisla_espalda:[3,12,60],aisla_hombro:[3,15,60],aisla_biceps:[3,12,60],aisla_triceps:[3,12,60],
  aisla_cuadriceps:[3,12,75],aisla_isquios:[3,12,75],aisla_gluteo:[3,15,60],aductores:[3,15,60],gemelo:[4,15,45],core:[3,12,45],
  lumbar:[3,12,60],antebrazo:[3,15,45],cardio:[1,"600s",0],movilidad:[2,10,15],estiramiento:[2,"30s",15],postura:[2,12,30],equilibrio:[2,"30s",30]};
const B=[],lista=t=>t?t.split(","):[];
/* m: "principales>secundarios"; x: lo que se sale de lo normal de su patron */
function b(s,n,al,m,eq,pat,pasos,x){const [p,s2]=m.split(">").map(lista),d=DOSIS[pat],seg=typeof d[1]==="string",
  o=Object.assign({s:s,n:n,al:al?al.split("|"):[],p:p,s2:s2||[],eq:eq,pat:pat,t:pat==="cardio"?"cardio":seg?"hold":"reps",
    load:["mancuerna","barra","maquina","polea"].indexOf(eq)>=0&&!seg,sets:d[0],reps:seg?undefined:d[1],holdSec:seg?parseInt(d[1]):undefined,rest:d[2],pasos:pasos,dif:1},x);
  if(o.t.indexOf("hold")===0||o.t==="cardio")o.reps=undefined;else o.holdSec=undefined;
  /* sin kilos se recupera antes */
  if(!o.load&&o.rest>90&&!(x&&x.rest))o.rest=90;
  B.push(o);}
/* los que la app ya trae: todo sale de EX y ZONAS, que mandan. De reps y segundos, solo lo que pide su tipo, como en b() */
function ya(s,id,al,pat,dif){const e=EX[id],z=ZONAS[id],seg=!!e&&/^(hold|cardio)/.test(e.type);if(!e||!z)return;
  B.push({s:s,n:e.name,al:al?al.split("|"):[],p:z.p,s2:z.s||[],eq:z.eq||"",pat:pat,t:e.type,load:!!e.load,sets:e.sets,reps:seg?undefined:e.reps,holdSec:seg?e.holdSec:undefined,
    rest:e.rest,pasos:e.steps,dif:dif||1,yaEs:id});}

/* ---- pecho ---- */
b("bench-press","Press de banca con barra","press plano con barra|pecho plano|press banca","pecho>triceps,delt_anterior","barra","empuje_h",
  ["Acuéstate con los ojos debajo de la barra, los pies firmes en el piso y los omóplatos juntos.","Toma la barra un poco más abierta que los hombros y bájala con control hasta la mitad del pecho.","Empuja hasta estirar los brazos sin despegar la cadera del banco. Si vas pesado, que alguien te cuide o usa los seguros."],{sets:4,reps:8,dif:2});
b("incline-bench-press","Press inclinado con barra","pecho inclinado con barra|pecho superior con barra|banco inclinado","pecho>delt_anterior,triceps","barra","empuje_h",
  ["Pon el banco entre 30 y 45 grados y apoya bien la espalda, con los pies firmes en el piso.","Baja la barra con control hasta la parte alta del pecho, con los codos algo por debajo de los hombros.","Empuja hacia arriba hasta estirar los brazos, sin encoger los hombros."],{sets:4,reps:8,dif:2});
b("incline-dumbbell-press","Press inclinado con mancuernas","pecho inclinado con mancuernas|pecho superior con mancuernas|banco inclinado","pecho>delt_anterior,triceps","mancuerna","empuje_h",
  ["Pon el banco entre 30 y 45 grados y sube las mancuernas a los lados del pecho.","Empuja hacia arriba hasta estirar los brazos, con las manos por encima de los hombros.","Baja en dos o tres segundos hasta sentir el estiramiento en el pecho."],{dif:2});
ya("dumbbell-bench-press","press_banca_db","press plano con mancuernas|press de banca con mancuernas|flat dumbbell press","empuje_h",2);
b("decline-bench-press","Press declinado con barra","pecho inferior con barra|banco declinado","pecho>triceps,delt_anterior","barra","empuje_h",
  ["Engancha los pies en el banco declinado y acuéstate con la cabeza más baja que la cadera.","Baja la barra con control hasta la parte baja del pecho.","Empuja hasta estirar los brazos. Pide ayuda para sacar y dejar la barra."],{dif:2});
b("machine-chest-press","Press de pecho en máquina","press sentado en máquina|chest press|press horizontal","pecho>triceps,delt_anterior","maquina","empuje_h",
  ["Ajusta el asiento para que los agarres queden a la altura de la mitad del pecho y apoya la espalda.","Empuja al frente hasta estirar los brazos, con los hombros abajo.","Vuelve despacio hasta sentir el estiramiento, sin que las placas se golpeen."]);
ya("pec-deck","pec_deck","mariposa|contractora|aperturas en máquina|butterfly|peck deck","aisla_pecho");
ya("low-to-high-cable-fly","cruce_poleas","cruce de poleas bajas|cruce de poleas desde abajo|low to high cable fly|low cable fly","aisla_pecho");
b("cable-fly","Cruce de poleas de arriba hacia abajo","cruce de poleas|cruce de poleas altas|high to low cable fly|aperturas en polea|crossover","pecho>delt_anterior","polea","aisla_pecho",
  ["Pon las dos poleas arriba, toma un agarre en cada mano, da un paso al frente e inclina un poco el torso.","Con los codos apenas flexionados, lleva las manos hacia abajo y al centro hasta juntarlas frente a la cadera.","Abre despacio hasta sentir el estiramiento en el pecho, sin que los hombros se vayan atrás."]);
ya("push-up","flexiones","lagartijas|push ups|pushups|planchas de pecho","empuje_h");
b("weighted-push-up","Flexiones con disco en la espalda","flexiones con peso|lagartijas con peso|push ups con lastre","pecho>triceps,delt_anterior,core","mancuerna","empuje_h",
  ["En posición de flexión, pide que te pongan un disco en la espalda alta, entre los omóplatos.","Baja en bloque hasta que el pecho casi toque el piso, con los codos a unos 45 grados.","Empuja hasta estirar los brazos, sin que la cadera se hunda ni el disco se corra."],{mat:"Disco",dif:2});

/* ---- hombro ---- */
b("overhead-press","Press militar con barra de pie","press militar|press de hombro con barra|press por encima de la cabeza","delt_anterior>delt_lateral,triceps,core","barra","empuje_v",
  ["De pie, con la barra apoyada sobre la parte alta del pecho y las manos apenas más abiertas que los hombros.","Aprieta abdomen y glúteos y empuja la barra recto hacia arriba, metiendo la cabeza al pasar.","Baja con control hasta la clavícula, sin arquear la espalda baja."],{sets:4,reps:8,dif:2});
ya("seated-dumbbell-press","press_hombro_db","press militar con mancuernas|press de hombro sentado|hombro con mancuernas","empuje_v");
b("arnold-press","Press Arnold","press de hombro con giro","delt_anterior>delt_lateral,triceps","mancuerna","empuje_v",
  ["Empieza con las mancuernas frente a los hombros y las palmas mirando hacia ti.","Mientras subes, abre los codos y gira las palmas hasta que miren al frente con los brazos estirados.","Baja por el mismo camino, girando otra vez hasta el inicio."],{dif:2});
ya("lateral-raise","elevaciones_laterales","vuelos laterales|laterales con mancuernas|side raise","aisla_hombro");
b("cable-lateral-raise","Elevaciones laterales en polea","vuelos laterales en polea|laterales en polea","delt_lateral>trapecio_cuello","polea","aisla_hombro",
  ["Con las poleas abajo, párate en el centro y toma un agarre en cada mano, con los brazos a los lados.","Sube los brazos a los lados hasta la altura de los hombros, con los codos apenas flexionados.","Baja lento: la polea sigue tirando hasta abajo, no la sueltes. Con una sola polea, un brazo a la vez."]);
b("front-raise","Elevaciones frontales con mancuernas","vuelos frontales|frontales con mancuernas","delt_anterior>delt_lateral,pecho","mancuerna","aisla_hombro",
  ["De pie, con una mancuerna en cada mano delante de los muslos.","Sube un brazo al frente, casi recto, hasta la altura del hombro.","Baja despacio y cambia de brazo, sin balancear el tronco."]);
ya("rear-delt-fly","reverse_fly","pájaros|reverse fly con mancuernas|vuelos posteriores|hombro posterior","aisla_hombro");
b("reverse-pec-deck","Aperturas de pecho en máquina con agarres","fly en máquina|aperturas en máquina brazos rectos|máquina de aperturas","pecho>delt_anterior","maquina","aisla_pecho",
  ["Siéntate con la espalda contra el respaldo y toma los agarres a la altura del pecho, con los codos apenas flexionados.","Junta las manos al frente, abrazando, y aprieta el pecho un segundo.","Abre despacio hasta la línea de los hombros, sin pasarte atrás."]);
b("face-pull","Jalón a la cara en polea (face pull)","tirón a la cara|jalón a la cara|remo a la cara|facepull","delt_posterior>espalda,trapecio_cuello","polea","aisla_hombro",
  ["Pon la cuerda en la polea a la altura de la cara o un poco más arriba y da un paso atrás.","Tira hacia la cara separando las puntas de la cuerda, con los codos altos y abiertos.","Aprieta un segundo atrás y vuelve despacio, sin echar el cuerpo hacia atrás."]);
b("upright-row","Remo al mentón con barra","remo vertical|remo alto|jalón al mentón","delt_lateral>trapecio_cuello,biceps","barra","aisla_hombro",
  ["De pie, toma la barra con las manos al ancho de los hombros y los brazos estirados.","Súbela pegada al cuerpo llevando los codos hacia arriba y afuera, solo hasta la altura de los hombros.","Baja con control. Si te molesta el hombro, abre más el agarre o sube menos."],{reps:12,dif:2});

/* ---- espalda y peso muerto ---- */
b("deadlift","Peso muerto con barra","peso muerto convencional|deadlift","gluteo,isquios>lumbar,espalda,cuadriceps,antebrazo","barra","cadera",
  ["Pies al ancho de la cadera, con la barra sobre la mitad del pie. Agáchate y tómala por fuera de las piernas.","Saca el pecho, espalda recta y abdomen firme, y empuja el piso con los pies.","Sube con la barra pegada al cuerpo hasta quedar derecho, sin echarte atrás.","Bájala llevando primero la cadera atrás. Si la espalda se redondea, baja el peso."],{sets:4,reps:6,rest:180,dif:3});
b("romanian-deadlift","Peso muerto rumano con barra","rumano con barra|rdl","isquios>gluteo,lumbar","barra","cadera",
  ["De pie, con la barra pegada a los muslos y las rodillas apenas flexionadas.","Lleva la cadera atrás y baja la barra rozando las piernas hasta sentir tirantes los isquios.","Sube empujando la cadera al frente y apretando los glúteos. La espalda no cambia de forma."],{rest:120,dif:2});
b("barbell-row","Remo con barra","remo inclinado con barra|remo a dos manos|bent over barbell row","espalda>biceps,delt_posterior,lumbar","barra","traccion_h",
  ["Inclina el torso llevando la cadera atrás, con la espalda recta y la barra colgando bajo los hombros.","Tira de la barra hacia el ombligo con los codos cerca del cuerpo.","Aprieta los omóplatos arriba y baja con control, sin levantar el torso para ayudarte."],{sets:4,reps:8,dif:2});
b("t-bar-row","Remo en T","remo con barra T|remo T","espalda>biceps,delt_posterior,lumbar","maquina","traccion_h",
  ["Párate sobre la plataforma, inclina el torso con la espalda recta y toma el agarre.","Tira hacia el pecho llevando los codos atrás.","Baja hasta estirar los brazos, sin que los discos toquen el piso ni la espalda se redondee."],{dif:2});
ya("dumbbell-bent-over-row","remo_inclinado","remo con dos mancuernas","traccion_h",2);
ya("one-arm-dumbbell-row","remo_db","remo a una mano|serrucho","traccion_h");
b("chest-supported-row","Remo con el pecho apoyado","remo en T con apoyo|remo pecho apoyado en máquina","espalda>delt_posterior,biceps","maquina","traccion_h",
  ["Apoya el pecho en la almohadilla, con los pies firmes, y toma los agarres con los brazos estirados.","Tira de los codos hacia atrás hasta juntar los omóplatos, sin despegar el pecho.","Baja despacio hasta estirar los brazos del todo."]);
ya("seated-row","remo_polea","remo|remo bajo|remo gironda|remo sentado en polea","traccion_h");
ya("machine-row","remo_maquina","remo|remo en máquina","traccion_h");
ya("lat-pulldown","jalon_pecho","jalón|jalón en polea alta|dorsales en polea|polea al pecho|jalón abierto","traccion_v");
b("close-grip-lat-pulldown","Jalón al pecho con agarre cerrado","jalón con triángulo|jalón agarre neutro|jalón cerrado","espalda>biceps,delt_posterior","maquina","traccion_v",
  ["Pon el agarre en triángulo, ajusta la almohadilla sobre los muslos y tómalo con los brazos estirados.","Saca el pecho y tira hacia la parte alta del pecho, con los codos bajando pegados al cuerpo.","Sube despacio hasta estirar los brazos, sin levantarte del asiento."]);
ya("straight-arm-pulldown","pullover_polea","pullover en polea|jalón con brazos estirados|jalón con brazos rectos|pull over en polea|dorsal con brazos estirados","aisla_espalda");
b("pull-up","Dominadas","dominadas pronas|barra fija|pull ups","espalda>biceps,antebrazo,core","pullbar","traccion_v",
  ["Cuélgate con las palmas hacia afuera, algo más abiertas que los hombros.","Baja los hombros y tira de los codos hacia el piso hasta que la barbilla pase la barra.","Baja con control hasta estirar los brazos, sin balancearte."],{reps:6,dif:3});
b("assisted-pull-up","Dominadas asistidas en máquina","dominadas con ayuda|gravitrón","espalda>biceps,antebrazo","maquina","traccion_v",
  ["Elige la ayuda: en esta máquina, más placas es más fácil. Apoya las rodillas en la almohadilla.","Tira de los codos hacia abajo hasta que la barbilla llegue a la barra.","Baja despacio hasta estirar los brazos. Cuando salgan fáciles, quita ayuda."],{load:false});
b("weighted-pull-up","Dominadas con peso","dominadas lastradas|dominadas con lastre","espalda>biceps,antebrazo,core","pullbar","traccion_v",
  ["Cuelga un disco del cinturón de lastre y agárrate a la barra con las palmas hacia afuera.","Sube hasta que la barbilla pase la barra, sin balancear el peso.","Baja en dos o tres segundos hasta estirar los brazos."],{sets:4,reps:6,rest:150,load:true,bw:true,mat:"Cinturón de lastre",dif:3});
b("chin-up","Dominadas supinas","dominadas para bíceps|chin ups|dominadas con palmas hacia ti","espalda,biceps>antebrazo,core","pullbar","traccion_v",
  ["Cuélgate con las palmas mirando hacia ti, al ancho de los hombros o más cerradas.","Tira hasta que la barbilla pase la barra, con los codos cerca del cuerpo.","Baja con control hasta estirar los brazos."],{reps:6,dif:3});
b("shrug","Encogimientos de hombros con barra","trapecios con barra|encogimientos con barra","trapecio_cuello>antebrazo","barra","aisla_hombro",
  ["De pie, con la barra delante de los muslos y los brazos estirados.","Sube los hombros recto hacia las orejas, sin doblar los codos ni girarlos.","Aprieta un segundo arriba y baja despacio."],{reps:12});

/* ---- pierna ---- */
b("squat","Sentadilla con barra","sentadilla|sentadilla libre|sentadilla trasera|back squat|cuclillas con barra","cuadriceps>gluteo,lumbar,core","barra","rodilla",
  ["Apoya la barra sobre la parte alta de la espalda, no en el cuello. Pies al ancho de los hombros, puntas algo afuera.","Baja la cadera entre las piernas, con el pecho arriba y las rodillas en la línea de los pies.","Llega al menos a que el muslo quede paralelo al piso y sube empujando con todo el pie.","Pon los seguros del rack a la altura de tu punto más bajo."],{sets:4,reps:8,rest:180,dif:3});
b("front-squat","Sentadilla frontal con barra","sentadilla delantera","cuadriceps>gluteo,core","barra","rodilla",
  ["Apoya la barra delante, sobre los hombros, con los brazos cruzados y los codos altos.","Baja recto, con el pecho arriba, hasta que el muslo quede paralelo al piso.","Sube empujando con todo el pie, sin dejar caer los codos."],{sets:4,reps:8,dif:3});
ya("hack-squat","hack_squat","jaca|sentadilla hack|hack","rodilla");
ya("leg-press","prensa_inclinada","prensa de pierna|prensa 45","rodilla");
ya("bulgarian-split-squat","sentadilla_bulgara","búlgara|zancada con pie elevado|zancada búlgara|estocada búlgara|desplante búlgaro|sentadilla dividida búlgara|split búlgaro","zancada",2);
ya("walking-lunge","zancadas_db","estocadas|desplantes|lunges|zancadas caminando","zancada");
b("step-up","Subida al banco con mancuernas","subida al cajón|step up|escalón|subir y bajar escalón","cuadriceps,gluteo>isquios,gemelo","mancuerna","zancada",
  ["De pie frente a un banco firme, con una mancuerna en cada mano, apoya un pie entero encima.","Sube empujando con ese pie, sin impulsarte con el de abajo.","Baja despacio con la misma pierna. Termina un lado y cambia."],{t:"reps_side",mat:"Banco o cajón"});
ya("leg-extension","extension_cuadriceps","extensión de pierna|sillón de cuádriceps|extensión de rodilla en máquina","aisla_cuadriceps");
ya("leg-curl","curl_femoral","curl femoral|camilla femoral|femoral acostado|curl de pierna","aisla_isquios");
ya("seated-leg-curl","curl_femoral_sentado","femoral sentado","aisla_isquios");
b("hip-thrust","Empuje de cadera con barra (hip thrust)","hip thrust con barra|empuje de cadera con barra|elevación de cadera en banco|puente con barra en banco","gluteo>isquios,cuadriceps","barra","cadera",
  ["Apoya la espalda alta en el borde del banco y la barra, con almohadilla, sobre la cadera.","Pies al ancho de la cadera, de modo que arriba las rodillas queden a 90 grados.","Empuja la cadera hasta alinear tronco y muslos y aprieta los glúteos un segundo.","Baja con control, con la barbilla metida y las costillas abajo."],{sets:4,rest:120,mat:"Banco",dif:2,antes:"Hip thrust con barra"});
ya("glute-bridge","glute_bridge","elevación de cadera en el piso|puente","aisla_gluteo");
b("good-morning","Buenos días con barra","good morning|bisagra con barra|inclinaciones con barra","isquios>lumbar,gluteo","barra","cadera",
  ["Apoya la barra sobre la parte alta de la espalda, no en el cuello, con los pies al ancho de la cadera.","Con las rodillas apenas flexionadas, lleva la cadera atrás y baja el pecho con la espalda recta.","Para al sentir tirantes los isquios y sube empujando la cadera al frente. Empieza con la barra sola."],{rest:120,dif:3});
ya("standing-calf-raise","elevacion_pantorrilla","pantorrilla de pie en máquina|gemelos de pie|elevación de talones en máquina|calf","gemelo");
b("seated-calf-raise","Elevación de gemelos sentado","pantorrilla sentado|elevación de talones sentado|sóleo","gemelo>","maquina","gemelo",
  ["Siéntate con la punta de los pies en la plataforma y la almohadilla sobre los muslos, cerca de las rodillas.","Sube los talones todo lo que puedas y aprieta un segundo.","Baja despacio hasta sentir el estiramiento, sin rebotar."]);

/* ---- brazo ---- */
b("bicep-curl","Curl de bíceps de pie con mancuernas","bíceps con mancuernas|curl alterno|flexión de codo|curl con mancuernas","biceps>antebrazo","mancuerna","aisla_biceps",
  ["De pie, con una mancuerna en cada mano y las palmas hacia adelante.","Dobla los codos y sube las mancuernas hasta los hombros, sin mover los codos del costado.","Baja en dos o tres segundos hasta estirar los brazos, sin balancear el cuerpo."]);
ya("hammer-curl","curl_martillo_cruzado","martillo|curl martillo con mancuernas|bíceps martillo","aisla_biceps");
ya("preacher-curl","curl_predicador","banco scott|predicador|curl scott|curl en banco scott","aisla_biceps");
b("cable-curl","Curl de bíceps en polea baja","bíceps en polea|curl con cable","biceps>antebrazo","polea","aisla_biceps",
  ["Pon la barra corta en la polea baja y tómala con las palmas hacia arriba, a un paso de la máquina.","Sube las manos hasta los hombros con los codos quietos al costado.","Baja despacio hasta estirar los brazos: la polea no deja de tirar."]);
b("reverse-curl","Curl invertido con barra","curl prono|bíceps agarre inverso|curl inverso","antebrazo>biceps","barra","antebrazo",
  ["De pie, toma la barra con las palmas mirando hacia abajo, al ancho de los hombros.","Dobla los codos y sube la barra sin que las muñecas se quiebren.","Baja con control hasta estirar los brazos. Usa menos peso que en el curl normal."],{reps:12});
b("wrist-curl","Curl de muñeca de pie con barra","antebrazo con barra|flexión de muñeca|curl de muñeca","antebrazo>","barra","antebrazo",
  ["De pie, toma la barra delante de los muslos con las palmas hacia adelante y los brazos estirados.","Deja que la barra baje hasta la punta de los dedos.","Cierra las manos y dobla las muñecas hacia arriba, sin mover los codos. Baja despacio."]);
ya("tricep-pushdown","extension_triceps_polea","jalón de tríceps|tríceps en polea|extensión de tríceps|pushdown|polea para tríceps","aisla_triceps");
ya("overhead-tricep-extension","extension_triceps_sobrecabeza_polea","copa en polea|tríceps tras nuca en polea","aisla_triceps");
ya("skull-crusher","press_frances","press francés|rompecráneos|extensión de tríceps acostado con barra","aisla_triceps");
b("close-grip-bench-press","Press de banca con agarre cerrado","press cerrado|press para tríceps","triceps>pecho,delt_anterior","barra","empuje_h",
  ["Acuéstate y toma la barra al ancho de los hombros, no más junto: las muñecas sufren.","Bájala hasta la parte baja del pecho con los codos pegados al cuerpo.","Empuja hasta estirar los brazos, pensando en apretar los tríceps."],{reps:8,dif:2});
ya("dip","fondos_paralelas","fondos|paralelas|dips","empuje_h",3);
b("assisted-dip","Fondos sentado en máquina","máquina de fondos|tríceps en máquina|dips en máquina","triceps>pecho,delt_anterior","maquina","aisla_triceps",
  ["Siéntate con la espalda apoyada y toma los agarres a los lados del cuerpo.","Empuja hacia abajo hasta estirar los brazos, con los hombros lejos de las orejas.","Sube despacio hasta que los codos queden a unos 90 grados."]);

/* ---- abdomen ---- */
b("plank","Plancha","plancha frontal|plancha abdominal|tabla|plank","core>delt_anterior,gluteo","","core",
  ["Apoya los antebrazos con los codos debajo de los hombros y las puntas de los pies en el piso.","Aprieta abdomen y glúteos para que el cuerpo quede en línea recta.","Respira normal y aguanta. Si la cadera se hunde, para ahí."],{t:"hold",holdSec:30});
b("side-plank","Plancha lateral","plancha de lado|oblicuos en plancha","core>gluteo,delt_lateral","","core",
  ["De lado, apoya el antebrazo con el codo debajo del hombro y los pies uno sobre otro.","Sube la cadera hasta que el cuerpo quede en línea recta.","Aguanta respirando, sin dejar caer la cadera, y cambia de lado."],{t:"hold_side",holdSec:20});
b("hanging-leg-raise","Elevación de piernas colgado","abdominales en barra|piernas colgado en barra","core>flexor_cadera,antebrazo","pullbar","core",
  ["Cuélgate de la barra con los brazos estirados y los hombros activos.","Sube las piernas casi rectas hasta la horizontal, llevando la pelvis hacia arriba.","Baja despacio, sin balancearte. Si no puedes, dobla las rodillas."],{reps:8,dif:3});
b("cable-crunch","Abdominales en polea sentado","crunch en polea|encogimiento abdominal en polea","core>","polea","core",
  ["Siéntate de espaldas a la polea alta con la cuerda a los lados de la cabeza.","Encoge el tronco llevando las costillas hacia la cadera. La cadera no se mueve.","Vuelve despacio. No tires con los brazos: solo sostienen la cuerda."],{reps:15});
b("ab-wheel","Rueda abdominal de rodillas","rueda|ab wheel|rollout","core>espalda,delt_anterior","","core",
  ["De rodillas sobre algo blando, toma la rueda con los brazos estirados debajo de los hombros.","Rueda hacia adelante con el abdomen apretado, hasta donde la espalda baja no se arquee.","Vuelve tirando con el abdomen. Empieza con recorridos cortos."],{reps:8,mat:"Rueda abdominal",dif:3});

/* ---- maquinas de cardio ---- */
b("running","Trote en caminadora","correr|trotar|trotadora|cinta|correr en banda","cuadriceps,isquios>gemelo,gluteo","maquina","cardio",
  ["Empieza caminando dos minutos y sube la velocidad poco a poco.","Pasos cortos y suaves, con el cuerpo derecho y sin agarrarte de las barras.","Baja la velocidad antes de parar, no saltes de la banda en marcha."],{holdSec:900,dif:2});
ya("walking","caminadora","caminar|trotadora|cinta|caminar en banda","cardio");
b("cycling","Bicicleta estática","bicicleta|spinning|bici|ciclismo","cuadriceps>gluteo,isquios,gemelo","maquina","cardio",
  ["Ajusta el sillín a la altura de la cadera: abajo, la rodilla queda apenas flexionada.","Pedalea a un ritmo parejo, con los hombros sueltos y sin rebotar en el sillín.","Sube la resistencia antes que la velocidad."],{holdSec:900});
b("rowing","Máquina de remo","remoergómetro|remo cardio|ergómetro","espalda,cuadriceps>isquios,gluteo,biceps,core","maquina","cardio",
  ["Empuja primero con las piernas, luego lleva el torso atrás y al final tira de los brazos hasta las costillas.","Vuelve al revés: brazos, torso y piernas.","Tirón fuerte y vuelta lenta, sin redondear la espalda."],{dif:2});
b("stair-climber","Escaladora","escalera|subir escaleras|máquina de escaleras|stairmaster","cuadriceps,gluteo>gemelo,isquios","maquina","cardio",
  ["Párate derecho y apoya el pie entero en cada escalón.","Sube a un ritmo que puedas mantener, con las manos apenas rozando las barras.","No te cuelgues de las barras ni te encorves: baja la velocidad."],{dif:2});

/* ---- mas pecho y hombro ---- */
ya("dumbbell-fly","aperturas_db","aperturas planas|vuelos de pecho|cristos","aisla_pecho",2);
b("incline-cable-fly","Aperturas inclinadas en polea","aperturas en banco inclinado con poleas|pecho superior en polea","pecho>delt_anterior","polea","aisla_pecho",
  ["Pon un banco inclinado entre las dos poleas bajas, acuéstate y toma un agarre en cada mano.","Con los codos apenas flexionados, junta las manos arriba, sobre la parte alta del pecho.","Abre despacio hasta sentir el estiramiento, sin bajar de la línea de los hombros."],{mat:"Banco",dif:2});
b("decline-dumbbell-press","Press declinado con mancuernas","pecho inferior con mancuernas","pecho>triceps,delt_anterior","mancuerna","empuje_h",
  ["Engancha los pies en el banco declinado y acuéstate con las mancuernas a los lados del pecho.","Empuja hacia arriba hasta estirar los brazos.","Baja con control hasta la altura del pecho. Pide que te alcancen las mancuernas."],{dif:2});
b("smith-machine-bench-press","Press de banca en máquina Smith","press en smith|press guiado|multipower","pecho>triceps,delt_anterior","maquina","empuje_h",
  ["Centra el banco para que la barra baje a la mitad del pecho y pon los topes de seguridad.","Gira la barra para soltarla y bájala con control hasta el pecho.","Empuja hasta estirar los brazos y vuelve a engancharla al terminar."]);
b("landmine-press","Press con barra anclada a una mano","landmine|press landmine|press en punta|press con barra anclada","delt_anterior,pecho>triceps,core","barra","empuje_v",
  ["Con un extremo de la barra fijo en el piso, sujeta el otro a la altura del hombro, con un pie adelantado.","Empuja hacia arriba y al frente hasta estirar el brazo, sin girar el tronco.","Vuelve despacio al hombro. Termina un lado y cambia."],{t:"reps_side",rest:90,mat:"Anclaje de barra",dif:2});
b("chest-dip","Fondos para pecho","fondos inclinado al frente|paralelas para pecho","pecho>triceps,delt_anterior","pullbar","empuje_h",
  ["Súbete a las paralelas con los brazos estirados y las piernas dobladas hacia atrás.","Inclina el torso al frente y baja con los codos algo abiertos, hasta que el brazo quede paralelo al piso.","Empuja hasta estirar los brazos, sin perder la inclinación."],{reps:8,dif:3});
b("weighted-dip","Fondos con peso","fondos lastrados|dips con lastre","triceps,pecho>delt_anterior","pullbar","empuje_h",
  ["Cuelga un disco del cinturón de lastre y súbete a las paralelas con los brazos estirados.","Baja con control hasta que el brazo quede paralelo al piso.","Empuja hasta arriba, sin que el disco se balancee."],{sets:4,reps:6,rest:150,load:true,bw:true,mat:"Cinturón de lastre",dif:3});
b("machine-shoulder-press","Press de hombro en máquina","press militar en máquina|hombro en máquina","delt_anterior>delt_lateral,triceps","maquina","empuje_v",
  ["Ajusta el asiento para que los agarres queden a la altura de los hombros y apoya la espalda.","Empuja hacia arriba hasta casi estirar los brazos.","Baja despacio hasta los hombros, sin despegar la espalda baja."]);
b("standing-dumbbell-press","Press de hombro de pie con mancuernas","press militar de pie con mancuernas","delt_anterior>delt_lateral,triceps,core","mancuerna","empuje_v",
  ["De pie, con las mancuernas a la altura de los hombros y las palmas al frente.","Aprieta abdomen y glúteos y empuja hacia arriba hasta estirar los brazos.","Baja con control. Si arqueas la espalda, baja el peso."],{dif:2});
b("push-press","Press de hombro con impulso","push press|press con envión","delt_anterior>triceps,cuadriceps,gluteo,core","barra","empuje_v",
  ["De pie, con la barra apoyada sobre la parte alta del pecho y los codos algo adelante.","Dobla un poco las rodillas y extiéndelas rápido para lanzar la barra hacia arriba.","Termina de empujar con los brazos hasta estirarlos.","Baja la barra al pecho amortiguando con las rodillas."],{sets:4,reps:6,dif:3});
b("machine-lateral-raise","Elevaciones laterales en máquina","vuelos laterales en máquina|laterales en máquina","delt_lateral>trapecio_cuello","maquina","aisla_hombro",
  ["Siéntate y apoya los brazos contra las almohadillas, con los codos a la altura del eje de la máquina.","Sube los codos a los lados hasta la altura de los hombros.","Baja despacio, sin que las placas se golpeen."]);
b("cable-front-raise","Elevación frontal en polea","frontales en polea|vuelo frontal en polea","delt_anterior>pecho","polea","aisla_hombro",
  ["De espaldas a la polea baja, toma el agarre con una mano, con el brazo estirado abajo.","Sube el brazo al frente, casi recto, hasta la altura del hombro.","Baja despacio. Termina un lado y cambia."],{t:"reps_side",reps:12});
b("plate-front-raise","Elevación frontal con disco","frontales con disco|volante","delt_anterior>pecho,core","mancuerna","aisla_hombro",
  ["De pie, toma un disco por los lados y déjalo colgar delante de los muslos.","Súbelo al frente con los brazos casi rectos, hasta la altura de los hombros.","Baja despacio, sin balancear el tronco."],{reps:12,mat:"Disco"});
ya("bent-over-rear-delt-raise","vuelos_posteriores_ligeros","pájaros inclinado|vuelos posteriores inclinado|bent over reverse fly","aisla_hombro");
b("cable-rear-delt-fly","Aperturas para hombro posterior en polea","pájaros en polea|vuelos posteriores en polea|cruce inverso","delt_posterior>espalda,trapecio_cuello","polea","aisla_hombro",
  ["Con las poleas arriba, toma cada cable con la mano contraria y crúzalos delante de ti, con el torso algo inclinado.","Abre los brazos casi rectos hacia los lados, hasta la línea de los hombros.","Aprieta atrás un segundo y vuelve despacio."]);
ya("dumbbell-external-rotation","rotacion_externa_db","rotadores del hombro|manguito rotador con mancuerna|external rotation","aisla_hombro");
ya("reverse-machine-fly","pec_deck_inverso","pájaros en máquina|mariposa inversa|deltoides posterior en máquina|reverse fly machine","aisla_hombro");

/* ---- mas espalda ---- */
b("pendlay-row","Remo Pendlay","remo desde el piso|remo con barra desde el piso","espalda>biceps,delt_posterior,lumbar","barra","traccion_h",
  ["Con la barra en el piso, inclina el torso hasta que quede casi paralelo al suelo y tómala algo más ancho que los hombros.","Tira con fuerza hacia la parte baja del pecho, sin levantar el torso.","Deja la barra en el piso en cada repetición y vuelve a tensar la espalda antes de la siguiente."],{sets:4,reps:6,dif:3});
ya("inverted-row","remo_invertido","remo australiano|dominada australiana|remo en barra baja","traccion_h",2);
b("meadows-row","Remo a una mano con barra anclada","remo meadows|remo landmine","espalda>biceps,delt_posterior","barra","traccion_h",
  ["Ponte de lado al extremo cargado de la barra, inclina el torso y apoya el antebrazo libre en el muslo.","Toma la punta de la barra y tira llevando el codo atrás y arriba.","Baja hasta sentir el estiramiento en la espalda. Termina un lado y cambia."],{t:"reps_side",rest:90,mat:"Anclaje de barra",dif:2});
b("single-arm-cable-row","Remo a una mano en polea","remo unilateral en polea|remo de pie en polea","espalda>biceps,delt_posterior,core","polea","traccion_h",
  ["Con la polea a la altura del abdomen, toma el agarre con una mano y adelanta el pie contrario.","Tira del codo hacia atrás hasta que la mano llegue a las costillas.","Vuelve despacio hasta estirar el brazo, sin girar la cadera."],{t:"reps_side",rest:90});
b("wide-grip-lat-pulldown","Jalón al pecho con agarre abierto","jalón abierto|jalón agarre ancho|polea al pecho ancho","espalda>biceps,delt_posterior","maquina","traccion_v",
  ["Toma la barra bastante más abierta que los hombros y ajusta la almohadilla sobre los muslos.","Saca el pecho y lleva la barra a la parte alta del pecho, con los codos hacia abajo.","Sube despacio hasta estirar los brazos. No la bajes por detrás de la nuca."]);
b("neutral-grip-pull-up","Dominadas con agarre neutro","dominadas palmas enfrentadas|dominadas martillo","espalda>biceps,antebrazo,core","pullbar","traccion_v",
  ["Cuélgate de los agarres paralelos, con las palmas mirándose.","Tira de los codos hacia abajo hasta que la barbilla pase las manos.","Baja con control hasta estirar los brazos."],{reps:6,dif:3});
b("assisted-chin-up","Dominadas supinas asistidas","chin up en máquina|dominada supina con ayuda","espalda,biceps>antebrazo","maquina","traccion_v",
  ["Elige la ayuda: en esta máquina, más placas es más fácil. Apoya las rodillas en la almohadilla.","Con las palmas hacia ti, tira hasta que la barbilla llegue a la barra.","Baja despacio hasta estirar los brazos."],{load:false});
b("weighted-chin-up","Dominadas supinas con peso","chin up con lastre|supinas lastradas","espalda,biceps>antebrazo,core","pullbar","traccion_v",
  ["Cuelga un disco del cinturón de lastre y agárrate a la barra con las palmas hacia ti.","Sube hasta que la barbilla pase la barra, sin balancear el peso.","Baja en dos o tres segundos hasta estirar los brazos."],{sets:4,reps:6,rest:150,load:true,bw:true,mat:"Cinturón de lastre",dif:3});
b("rack-pull","Peso muerto desde soportes","rack pull|peso muerto parcial|peso muerto alto","gluteo,espalda>isquios,lumbar,trapecio_cuello,antebrazo","barra","cadera",
  ["Apoya la barra en los seguros del rack, a la altura de las rodillas o un poco más abajo.","Tómala con la espalda recta y el pecho arriba, y sube empujando la cadera al frente.","Baja con control hasta los seguros, sin golpear."],{sets:4,reps:6,rest:180,dif:2});
ya("back-extension","hiperextension_banco","hiperextensiones|lumbares en banco|silla romana","lumbar");
ya("dumbbell-shrug","encogimientos_db","trapecios con mancuernas","aisla_hombro");
ya("lying-neck-flexion","cuello_flexion_supina","levantar la cabeza acostado|neck flexion|neck curl","cuello");
ya("chin-tuck","chin_tuck","chin tuck|doble mentón","cuello");
ya("manual-neck-extension","cuello_extension_manual","cuello hacia atrás con las manos|neck extension","cuello");
ya("neck-isometrics","isometricos_cervicales","isométricos de cuello|empujar la cabeza con la mano|neck isometrics","cuello");
ya("manual-neck-side-flexion","cuello_lateral_manual","cuello de lado con la mano|neck side flexion","cuello");

/* ---- mas pierna y gluteo ---- */
ya("goblet-squat","sentadilla_goblet","sentadilla goblet|sentadilla con mancuerna","rodilla");
ya("smith-machine-squat","sentadilla_smith","sentadilla guiada|sentadilla en multipower|sentadilla en máquina","rodilla");
b("belt-squat","Sentadilla con cinturón","belt squat|sentadilla en máquina de cinturón","cuadriceps>gluteo,aductores","maquina","rodilla",
  ["Engancha el cinturón a la máquina, sobre la cadera, y párate en la plataforma con los pies al ancho de los hombros.","Suelta el seguro y baja la cadera entre las piernas, con el tronco derecho.","Sube empujando con todo el pie. La espalda casi no carga."],{rest:120});
b("sumo-deadlift","Peso muerto sumo con barra","sumo|peso muerto piernas abiertas","gluteo,aductores>isquios,cuadriceps,lumbar,espalda","barra","cadera",
  ["Pies bien abiertos, puntas hacia afuera, con la barra pegada a las piernas.","Baja la cadera, toma la barra por dentro de las rodillas y saca el pecho.","Empuja el piso abriendo las rodillas hacia los pies y sube con la barra pegada al cuerpo.","Baja con control, sin redondear la espalda."],{sets:4,reps:6,rest:180,dif:3});
b("trap-bar-deadlift","Peso muerto con barra hexagonal","trap bar|barra hexagonal|peso muerto hexagonal","gluteo,cuadriceps>isquios,lumbar,trapecio_cuello,antebrazo","barra","cadera",
  ["Párate en el centro de la barra hexagonal, agáchate y toma los agarres a los lados.","Saca el pecho, aprieta el abdomen y empuja el piso hasta quedar derecho.","Baja con la espalda recta, llevando la cadera atrás y doblando las rodillas."],{sets:4,reps:8,rest:150,mat:"Barra hexagonal",dif:2});
ya("lying-leg-curl","curl_femoral","curl femoral|camilla femoral|femoral acostado|curl de pierna","aisla_isquios");
b("nordic-hamstring-curl","Curl nórdico","nórdico|nordic curl|isquios de rodillas","isquios>gluteo,core","","aisla_isquios",
  ["De rodillas sobre algo blando, con los tobillos bien sujetos por un apoyo o un compañero.","Déjate caer hacia adelante lo más lento que puedas, recto de las rodillas a la cabeza.","Apoya las manos al llegar abajo y empújate para volver. Pocas repeticiones: es muy exigente."],{reps:5,rest:90,mat:"Apoyo para los tobillos",dif:3});
b("single-leg-romanian-deadlift","Peso muerto rumano a una pierna","rumano unilateral|peso muerto a una pierna","isquios,gluteo>lumbar,core","mancuerna","cadera",
  ["De pie sobre una pierna, con la rodilla apenas flexionada y las mancuernas delante del muslo.","Lleva la cadera atrás y baja las mancuernas mientras la otra pierna sube recta detrás.","Vuelve apretando el glúteo, sin girar la cadera. Termina un lado y cambia."],{t:"reps_side",reps:8,rest:90,dif:2});
b("reverse-lunge","Zancada hacia atrás con mancuernas","desplante atrás|estocada atrás|zancada inversa","cuadriceps,gluteo>isquios","mancuerna","zancada",
  ["De pie, con una mancuerna en cada mano.","Da un paso largo hacia atrás y baja hasta que la rodilla casi toque el piso.","Empuja con el pie de adelante para volver. Termina un lado y cambia."]);
ya("split-squat","zancada_estatica","sentadilla dividida|estocada estática|desplante fijo","zancada");
b("cable-kickback","Patada de glúteo en polea de pie","patada trasera en polea|glúteo en polea","gluteo>isquios","polea","aisla_gluteo",
  ["Engancha la tobillera a la polea baja y párate de frente a la máquina, con las manos apoyadas.","Lleva la pierna recta hacia atrás hasta apretar el glúteo, sin arquear la espalda.","Vuelve despacio. Termina un lado y cambia."],{t:"reps_side",mat:"Tobillera"});
ya("hip-abduction-machine","abductores_maquina","abducción en máquina|abrir piernas en máquina","aisla_gluteo");
b("single-leg-glute-bridge","Puente de glúteo a una pierna","puente unilateral|elevación de cadera a una pierna","gluteo>isquios,core","","aisla_gluteo",
  ["Boca arriba, con un pie apoyado cerca del glúteo y la otra pierna estirada.","Empuja con el talón y sube la cadera hasta alinear el muslo con el tronco.","Aprieta un segundo y baja despacio, sin que la cadera se incline. Cambia de lado."],{t:"reps_side",reps:12,dif:2});
b("barbell-glute-bridge","Puente de glúteo con barra","puente con barra en el piso|elevación de cadera con barra","gluteo>isquios","barra","cadera",
  ["Acuéstate en el piso con las rodillas dobladas y la barra, con almohadilla, sobre la cadera.","Sujeta la barra y empuja con los talones hasta alinear tronco y muslos.","Aprieta los glúteos un segundo y baja con control."],{rest:120,reps:12});
b("dumbbell-glute-bridge","Puente de glúteo con mancuerna","puente con peso|elevación de cadera con mancuerna","gluteo>isquios","mancuerna","aisla_gluteo",
  ["Boca arriba, rodillas dobladas, con una mancuerna apoyada sobre la cadera.","Empuja con los talones y sube la cadera hasta alinear tronco y muslos.","Aprieta los glúteos un segundo y baja despacio."],{reps:12});
ya("dumbbell-hip-thrust","hip_thrust_db","hip thrust con mancuerna|elevación de cadera en banco","cadera");
ya("smith-machine-hip-thrust","maquina_gluteo","hip thrust en máquina|hip thrust en smith|empuje de glúteo","cadera");
b("smith-machine-romanian-deadlift","Peso muerto rumano en máquina Smith","rumano en smith|rumano guiado|multipower","isquios>gluteo,lumbar","maquina","cadera",
  ["Toma la barra de la Smith al ancho de los hombros, con los pies debajo y las rodillas apenas flexionadas.","Lleva la cadera atrás y baja hasta sentir tirantes los isquios.","Sube empujando la cadera al frente y apretando los glúteos."],{rest:120});
ya("dumbbell-romanian-deadlift","peso_muerto_rumano_db","rumano con mancuernas","cadera");
b("kettlebell-romanian-deadlift","Peso muerto rumano con pesa rusa","rumano con kettlebell|bisagra con pesa rusa","isquios,gluteo>lumbar","mancuerna","cadera",
  ["De pie, toma la pesa rusa con las dos manos delante de los muslos.","Lleva la cadera atrás y baja la pesa cerca de las piernas, con la espalda recta.","Sube empujando la cadera al frente y apretando los glúteos."],{reps:12,rest:90,mat:"Pesa rusa"});
b("cable-pull-through","Bisagra de cadera en polea","pull through|jalón entre piernas","gluteo,isquios>lumbar","polea","cadera",
  ["Pon la cuerda en la polea baja, tómala con las dos manos y aléjate un paso.","Lleva la cadera atrás dejando que la cuerda tire de ti, con la espalda recta.","Vuelve empujando la cadera al frente y aprieta los glúteos, sin tirar con los brazos."],{reps:12,rest:90});
b("machine-glute-kickback","Patada de glúteo en polea inclinado","patada de glúteo en máquina|glúteo en máquina|kickback","gluteo>isquios","polea","aisla_gluteo",
  ["Engancha la tobillera al cable y apoya los antebrazos en la máquina, con el torso inclinado.","Empuja la pierna hacia atrás y arriba hasta apretar el glúteo.","Vuelve despacio, sin arquear la espalda. Termina un lado y cambia."],{t:"reps_side",mat:"Tobillera"});
b("cable-standing-hip-abduction","Abducción de cadera en polea","abductores en polea|glúteo medio en polea","gluteo>core","polea","aisla_gluteo",
  ["Ponte de lado a la polea baja, con la tobillera en la pierna de afuera, y sujétate de la máquina.","Lleva la pierna hacia el lado sin inclinar el tronco.","Vuelve despacio, sin dejar que el peso descanse. Cambia de lado."],{t:"reps_side",mat:"Tobillera"});
b("cable-standing-hip-adduction","Aducción de cadera en polea","aductores en polea|cerrar pierna en polea","aductores>core","polea","aductores",
  ["Ponte de lado a la polea baja, con la tobillera en la pierna de adentro, la más cercana, y sujétate.","Con la pierna abierta hacia la máquina, crúzala por delante de la que te sostiene.","Vuelve despacio hasta sentir el estiramiento por dentro del muslo. Cambia de lado."],{t:"reps_side",mat:"Tobillera"});
ya("hip-adduction-machine","aductores_maquina","aductores sentado|aducción en máquina|cerrar piernas en máquina","aductores");
b("smith-machine-bulgarian-split-squat","Sentadilla búlgara en máquina Smith","búlgara en smith|búlgara guiada","cuadriceps,gluteo>isquios","maquina","zancada",
  ["Pon un banco detrás de la Smith, apoya la barra en la espalda alta y un pie sobre el banco.","Baja recto hasta que el muslo de adelante quede paralelo al piso.","Empuja con el pie de adelante para subir. Termina un lado y cambia."],{mat:"Banco",dif:2});
b("smith-machine-reverse-lunge","Zancada hacia atrás en máquina Smith","desplante atrás en smith|estocada en smith","cuadriceps,gluteo>isquios","maquina","zancada",
  ["Con la barra de la Smith en la espalda alta, párate derecho debajo.","Da un paso atrás y baja hasta que la rodilla casi toque el piso.","Empuja con el pie de adelante para volver. Termina un lado y cambia."]);
b("smith-machine-split-squat","Zancada estática en máquina Smith","sentadilla dividida en smith|estocada fija en smith","cuadriceps,gluteo>isquios","maquina","zancada",
  ["Con la barra de la Smith en la espalda alta, pon un pie adelante y el otro atrás, y no los muevas.","Baja recto hasta que la rodilla de atrás casi toque el piso.","Sube empujando con el pie de adelante. Termina un lado y cambia."]);
b("heel-elevated-goblet-squat","Sentadilla copa con talones elevados (goblet)","sentadilla goblet con talones elevados|sentadilla con cuña|goblet con discos en los talones","cuadriceps>gluteo","mancuerna","rodilla",
  ["Apoya los talones en una cuña o en dos discos pequeños y sujeta la mancuerna contra el pecho.","Baja recto, dejando que las rodillas pasen la punta de los pies, hasta donde llegues con control.","Sube empujando con todo el pie."],{reps:12,rest:90,mat:"Cuña o discos",antes:"Sentadilla goblet con talones elevados"});
b("dumbbell-sumo-squat","Sentadilla sumo con mancuerna","sentadilla abierta|plié|sumo con mancuerna","gluteo,aductores>cuadriceps","mancuerna","rodilla",
  ["Pies bien abiertos y puntas hacia afuera, con una mancuerna colgando entre las piernas.","Baja la cadera recto, con las rodillas en la línea de los pies y el pecho arriba.","Sube empujando con los talones y aprieta los glúteos."],{reps:12,rest:90});
b("dumbbell-sumo-deadlift","Peso muerto sumo con mancuernas","sumo con dos mancuernas","gluteo,aductores>isquios,lumbar","mancuerna","cadera",
  ["Pies bien abiertos y puntas hacia afuera, con las mancuernas colgando por dentro de las piernas.","Lleva la cadera atrás y baja las mancuernas hacia el piso, con la espalda recta.","Sube empujando la cadera al frente y apretando los glúteos."],{rest:120});
b("front-foot-elevated-split-squat","Zancada con el pie de adelante elevado","sentadilla dividida elevada|zancada en cajón","cuadriceps,gluteo>isquios","mancuerna","zancada",
  ["Pon el pie de adelante sobre un escalón o cajón bajo y el otro atrás, con una mancuerna en cada mano.","Baja recto hasta que la rodilla de atrás quede cerca del piso.","Empuja con el pie de adelante para subir. Termina un lado y cambia."],{mat:"Escalón o cajón",dif:2});
b("deficit-reverse-lunge","Zancada hacia atrás desde un escalón","zancada con déficit|desplante atrás desde cajón","gluteo,cuadriceps>isquios","mancuerna","zancada",
  ["De pie sobre un escalón bajo, con una mancuerna en cada mano.","Da un paso atrás hasta el piso y baja la rodilla más abajo que el escalón.","Empuja con el pie que quedó arriba para volver. Termina un lado y cambia."],{mat:"Escalón o cajón",dif:2});
b("dumbbell-lateral-lunge","Zancada lateral con mancuernas","desplante lateral|estocada de lado","aductores,cuadriceps>gluteo","mancuerna","zancada",
  ["De pie, con una mancuerna en cada mano.","Da un paso largo al lado y baja la cadera sobre esa pierna, con la otra estirada.","Empuja con ese pie para volver al centro. Termina un lado y cambia."],{dif:2});
b("dumbbell-curtsy-lunge","Zancada cruzada con mancuernas","reverencia|curtsy|zancada cruzada atrás","gluteo>cuadriceps,aductores","mancuerna","zancada",
  ["De pie, con una mancuerna en cada mano.","Lleva un pie atrás y cruzado por detrás del otro, y baja como en una reverencia.","La cadera sigue mirando al frente. Empuja con el pie de adelante para volver y cambia al terminar."],{dif:2});
b("landmine-squat","Sentadilla con barra anclada","sentadilla landmine|sentadilla en punta","cuadriceps>gluteo,core","barra","rodilla",
  ["Con un extremo de la barra fijo en el piso, sujeta el otro con las dos manos contra el pecho.","Baja la cadera entre las piernas, con el pecho arriba.","Sube empujando con todo el pie, sin separar la barra del pecho."],{rest:120,mat:"Anclaje de barra"});
b("landmine-romanian-deadlift","Peso muerto rumano con barra anclada","rumano landmine","isquios,gluteo>lumbar","barra","cadera",
  ["Con un extremo de la barra fijo en el piso, toma el otro con las dos manos delante de los muslos.","Lleva la cadera atrás y baja la barra con la espalda recta.","Sube empujando la cadera al frente y apretando los glúteos."],{rest:120,mat:"Anclaje de barra"});
b("kettlebell-swing","Balanceo con pesa rusa","swing|kettlebell swing|columpio ruso","gluteo,isquios>core,lumbar","mancuerna","cadera",
  ["De pie, con los pies algo más abiertos que la cadera, toma la pesa rusa con las dos manos.","Lleva la cadera atrás y deja que la pesa pase entre las piernas, con la espalda recta.","Extiende la cadera de golpe: ese empuje la lleva hasta la altura del pecho, no los brazos.","Déjala caer y guíala otra vez entre las piernas."],{reps:15,rest:90,mat:"Pesa rusa",dif:2});
b("glute-focused-back-extension","Hiperextensión para glúteo","extensión de cadera en banco romano|hiperextensión redondeada","gluteo>isquios,lumbar","banco","aisla_gluteo",
  ["Ajusta el banco romano para que la almohadilla quede justo debajo de la cadera, con las manos tras la cabeza.","Baja el torso doblando la cadera.","Sube apretando los glúteos y empujando la cadera contra la almohadilla. Para en línea recta, sin arquear la espalda."],{mat:"Banco romano"});
b("reverse-hyperextension","Hiperextensión inversa","reverse hyper|elevación de piernas boca abajo en banco","gluteo>isquios,lumbar","banco","aisla_gluteo",
  ["Acuéstate boca abajo en un banco alto, con la cadera en el borde y las piernas colgando. Agárrate bien.","Sube las piernas juntas hasta que queden en línea con el tronco, apretando los glúteos.","Baja despacio, sin balancearte ni arquear la espalda."],{dif:2});
b("donkey-calf-raise","Elevación de gemelos tipo burro","pantorrilla burro|donkey calf|gemelos inclinado","gemelo>","maquina","gemelo",
  ["Inclina el torso al frente con las manos apoyadas y la punta de los pies en un escalón.","El peso va sobre la cadera: el de la máquina o el de un compañero.","Sube los talones todo lo que puedas y baja despacio hasta sentir el estiramiento."],{dif:2});
b("leg-press-calf-raise","Elevación de gemelos en prensa","pantorrilla en prensa|talones en prensa","gemelo>","maquina","gemelo",
  ["En la prensa, apoya solo la punta de los pies en el borde de abajo de la plataforma, con las piernas casi estiradas.","Empuja con las puntas hasta estirar los tobillos.","Deja que la plataforma baje despacio hasta sentir el estiramiento. No quites los seguros."]);
b("wall-sit","Sentadilla isométrica en la pared","sentadilla en la pared|silla en la pared|sentadilla contra la pared|wall sit","cuadriceps>gluteo","wall","rodilla",
  ["Apoya la espalda en la pared y baja hasta que las rodillas queden a 90 grados, o algo más arriba si te cuesta.","Pies al ancho de la cadera, con los talones debajo de las rodillas.","Aguanta respirando normal, sin apoyar las manos en los muslos."],{t:"hold",holdSec:30,rest:60});
b("jump-squat","Sentadilla con salto","jump squat|salto vertical","cuadriceps,gluteo>gemelo","","rodilla",
  ["Baja a media sentadilla, con el pecho arriba.","Salta lo más alto que puedas, extendiendo cadera, rodillas y tobillos.","Cae suave con las rodillas dobladas y enlaza la siguiente. Si caes con ruido, descansa."],{rest:90,dif:2});
/* ---- mas brazo ---- */
ya("incline-dumbbell-curl","curl_biceps_db","curl con mancuernas sentado|curl sentado con mancuernas|curl inclinado|bíceps en banco inclinado","aisla_biceps");
ya("concentration-curl","curl_concentrado","concentrado|bíceps sentado a una mano","aisla_biceps");
ya("ez-bar-curl","curl_barra","curl con barra|bíceps con barra|curl de bíceps con barra|barbell curl|curl con barra z|curl barra ez","aisla_biceps");
b("spider-curl","Curl araña con barra","spider curl|bíceps con el pecho apoyado|curl araña","biceps>antebrazo","barra","aisla_biceps",
  ["Apoya el pecho en la parte alta del banco Scott y deja colgar los brazos rectos por el lado vertical, con la barra en las manos.","Dobla los codos y sube la barra hacia los hombros sin adelantar los codos.","Baja despacio hasta estirar los brazos."],{mat:"Banco Scott",dif:2});
b("rope-hammer-curl","Curl martillo en polea con cuerda","martillo en polea|martillo con cuerda|bíceps con cuerda","biceps,antebrazo>","polea","aisla_biceps",
  ["Pon la cuerda en la polea baja y tómala con las palmas mirándose.","Sube las manos hacia los hombros con los codos quietos al costado.","Baja despacio hasta estirar los brazos, sin echar el cuerpo atrás."]);
b("drag-curl","Curl arrastrado con barra","drag curl|curl pegado al cuerpo","biceps>antebrazo,delt_posterior","barra","aisla_biceps",
  ["De pie, toma la barra con las palmas hacia adelante, al ancho de los hombros.","Sube la barra rozando el cuerpo, llevando los codos hacia atrás, hasta la parte baja del pecho.","Baja por el mismo camino, sin encoger los hombros."],{dif:2});
b("rope-tricep-pushdown","Extensión de tríceps en polea con cuerda","jalón de tríceps con cuerda|tríceps con cuerda|pushdown con cuerda","triceps>","polea","aisla_triceps",
  ["Pon la cuerda en la polea alta, tómala con las palmas mirándose y pega los codos al costado.","Empuja hacia abajo hasta estirar los brazos y separa las puntas de la cuerda al final.","Sube despacio hasta que los codos queden a 90 grados, sin moverlos de su sitio."]);
b("dumbbell-skull-crusher","Press francés con mancuerna a dos manos","rompecráneos con mancuerna|extensión de tríceps acostado a dos manos","triceps>espalda,pecho","mancuerna","aisla_triceps",
  ["Acuéstate en el banco y sujeta una mancuerna con las dos manos sobre el pecho, con los brazos casi rectos.","Dobla los codos y baja la mancuerna por detrás de la cabeza, con cuidado.","Estira los brazos para volver, sin abrir los codos."],{mat:"Banco",dif:2});
b("single-dumbbell-skullcrusher","Extensión de tríceps acostado con mancuerna","rompecráneos con mancuerna|press francés con mancuerna|tríceps acostado","triceps>","mancuerna","aisla_triceps",
  ["Acuéstate en el banco con la mancuerna arriba de los hombros y los brazos estirados.","Sin mover la parte alta del brazo, dobla los codos y baja la mancuerna hasta quedar a un lado de la cabeza o justo detrás.","Estira los brazos y aprieta los tríceps arriba."],{mat:"Banco",dif:2});
ya("dumbbell-overhead-tricep-extension","extension_triceps_db","copa de tríceps|copa con mancuerna|extensión de tríceps con mancuerna|extensión de tríceps sentado|copa a dos manos|tríceps tras nuca con mancuerna","aisla_triceps");
b("single-arm-dumbbell-tricep-extension","Copa de tríceps a una mano","extensión sobre la cabeza a una mano|tríceps tras nuca a una mano","triceps>","mancuerna","aisla_triceps",
  ["De pie, sube una mancuerna con el brazo estirado por encima de la cabeza y sujeta ese brazo con la otra mano.","Dobla el codo y baja la mancuerna por detrás de la cabeza.","Estira el brazo sin separar el codo de la cabeza. Termina un lado y cambia."],{t:"reps_side"});
ya("bench-dip","fondos_banco","fondos entre bancos|dips en banco|tríceps en banco","aisla_triceps");
b("tricep-kickback","Patada de tríceps con mancuerna","patada de tríceps|kickback de tríceps|extensión de tríceps hacia atrás","triceps>delt_posterior","mancuerna","aisla_triceps",
  ["Apoya una mano en el banco, inclina el torso con la espalda recta y pega el codo al costado, doblado a 90 grados.","Estira el brazo hacia atrás hasta dejarlo recto y aprieta un segundo.","Vuelve despacio sin bajar el codo. Termina un lado y cambia."],{t:"reps_side",mat:"Banco"});
b("wrist-extension","Extensión de muñeca con mancuernas","antebrazo con mancuernas|muñeca hacia arriba|extensión de muñeca","antebrazo>","mancuerna","antebrazo",
  ["De pie, algo inclinado, con los codos doblados y una mancuerna en cada mano, palmas hacia abajo.","Sin mover los antebrazos, sube el dorso de las manos.","Baja despacio. Usa poco peso."]);
ya("farmer-carry","caminata_granjero","paseo del granjero|caminar con mancuernas|farmer walk|farmer carry","antebrazo");

/* ---- mas abdomen ---- */
b("crunch","Abdominales con las piernas en el banco","crunch|encogimientos abdominales|abdominal corto","core>","","core",
  ["Boca arriba, con las pantorrillas apoyadas en un banco y las manos a los lados de la cabeza.","Despega los hombros del piso llevando las costillas hacia la cadera. La espalda baja no se levanta.","Baja despacio, sin tirar del cuello con las manos."],{reps:15,mat:"Banco"});
b("reverse-crunch","Abdominal inverso","crunch inverso|elevación de cadera acostado|abdomen inferior","core>flexor_cadera","","core",
  ["Boca arriba, con los brazos a los lados y las rodillas dobladas.","Lleva las rodillas hacia el pecho y despega la cadera del piso enrollando la pelvis.","Baja despacio, sin impulso y sin arquear la espalda baja."]);
b("russian-twist","Giro ruso con balón medicinal","giro ruso|russian twist|giros de tronco|oblicuos con balón","core>flexor_cadera","","core",
  ["Sentado, con las rodillas dobladas, inclina el torso hacia atrás con la espalda recta y sujeta el balón al frente.","Gira el tronco y lleva el balón a un lado de la cadera.","Vuelve al centro y gira al otro lado, moviendo los hombros y no solo los brazos."],{reps:20,mat:"Balón medicinal"});
b("bicycle-crunch","Abdominales bicicleta","bicicleta en el piso|crunch cruzado|oblicuos en el piso","core>flexor_cadera","","core",
  ["Boca arriba, con las manos a los lados de la cabeza y las piernas en el aire.","Lleva un codo hacia la rodilla contraria mientras estiras la otra pierna.","Cambia de lado a ritmo lento, sin tirar del cuello."],{reps:20});
b("mountain-climber","Escaladores","mountain climbers|escalador|rodillas al pecho en plancha","core>flexor_cadera,delt_anterior,cuadriceps","","core",
  ["En plancha alta, con las manos debajo de los hombros y el cuerpo en línea recta.","Lleva una rodilla hacia el pecho y cambia de pierna, como si corrieras.","La cadera se queda baja y quieta. Empieza lento."],{reps:20});
ya("dead-bug","dead_bug","bicho muerto|dead bug|insecto muerto","core");
ya("bird-dog","bird_dog","bird dog|pájaro perro|brazo y pierna contrarios|cuadrupedia alterna","lumbar");
b("pallof-press","Press Pallof en polea","antirrotación en polea|pallof","core>delt_anterior","polea","core",
  ["Ponte de lado a la polea, a la altura del pecho, y sujeta el agarre con las dos manos contra el pecho.","Empuja las manos al frente hasta estirar los brazos, sin dejar que el cable te gire.","Aguanta dos segundos y vuelve. Termina un lado y cambia."],{t:"reps_side",reps:10});
b("cable-woodchop","Leñador en polea de arriba hacia abajo","woodchop|leñador|giro en polea","core>espalda,delt_anterior","polea","core",
  ["Con la polea arriba y de lado a ella, toma el agarre con las dos manos.","Baja las manos en diagonal hasta la cadera contraria, girando el tronco y los pies.","Vuelve despacio por la misma línea, con los brazos casi rectos. Termina un lado y cambia."],{t:"reps_side"});
b("half-kneeling-pallof-press","Press Pallof con una rodilla en el piso","pallof de rodillas|antirrotación de rodillas","core>gluteo,delt_anterior","polea","core",
  ["De lado a la polea, apoya una rodilla en el piso y sujeta el agarre contra el pecho.","Aprieta el glúteo de esa pierna y empuja las manos al frente sin girar el tronco.","Vuelve despacio al pecho. Termina un lado y cambia."],{t:"reps_side",reps:10,dif:2});
b("cable-pallof-hold","Pallof sostenido en polea","pallof isométrico|antirrotación isométrica","core>delt_anterior","polea","core",
  ["De lado a la polea, con el agarre a la altura del pecho, estira los brazos al frente.","Aprieta el abdomen para que el cable no te gire y aguanta respirando.","Vuelve las manos al pecho y cambia de lado."],{t:"hold_side",holdSec:20,load:true});
b("hanging-knee-raise","Elevación de rodillas colgado","rodillas al pecho en barra|abdominales colgado","core>flexor_cadera,antebrazo","pullbar","core",
  ["Cuélgate de la barra con los brazos estirados y los hombros activos.","Sube las rodillas hacia el pecho y enrolla la pelvis al final.","Baja despacio, sin balancearte."],{reps:10,dif:2});
b("captains-chair-knee-raise","Elevación de rodillas en silla romana","silla del capitán|captains chair|rodillas al pecho apoyado|abdominales en torre","core>flexor_cadera","maquina","core",
  ["Apoya los antebrazos y la espalda en la máquina y deja colgar las piernas.","Sube las rodillas hacia el pecho, enrollando la pelvis al final.","Baja despacio, sin despegar la espalda ni balancearte."],{load:false});
b("decline-sit-up","Abdominales en banco declinado","sit up declinado|abdominal en banco inclinado","core>flexor_cadera","banco","core",
  ["Engancha los pies en el banco declinado, con las manos a los lados de la cabeza.","Sube enrollando la espalda, de la cabeza hacia abajo, hasta quedar sentado.","Baja despacio y para antes de tocar el banco. No tires del cuello."],{dif:2});
b("weighted-crunch","Abdominales con disco","abdominales con peso|sit up con disco|crunch con peso","core>flexor_cadera","mancuerna","core",
  ["Boca arriba, con las rodillas dobladas y un disco sujeto contra el pecho.","Sube enrollando la espalda, con el disco siempre pegado al pecho.","Baja despacio, vértebra por vértebra."],{mat:"Disco",dif:2});
b("weighted-russian-twist","Giro ruso con mancuerna","russian twist con peso|oblicuos con mancuerna","core>flexor_cadera","mancuerna","core",
  ["Sentado, con las rodillas dobladas, inclina el torso hacia atrás con la espalda recta y sujeta la mancuerna con las dos manos.","Gira el tronco y lleva la mancuerna a un lado de la cadera.","Vuelve al centro y gira al otro lado, sin redondear la espalda."],{reps:20,dif:2});
b("dumbbell-side-bend","Flexión lateral con mancuerna","inclinación lateral|oblicuos con mancuerna de pie|side bend","core>lumbar","mancuerna","core",
  ["De pie, con una mancuerna en una mano y la otra detrás de la cabeza.","Inclínate hacia el lado de la mancuerna, sin irte al frente ni atrás.","Vuelve apretando el costado contrario. Termina un lado y cambia."],{t:"reps_side"});

/* ---- mas cardio ---- */
b("elliptical","Elíptica","máquina elíptica|escaladora elíptica","cuadriceps,gluteo>isquios,gemelo","maquina","cardio",
  ["Apoya el pie entero en los pedales y toma las palancas, con el cuerpo derecho.","Empuja y tira de las palancas al ritmo de las piernas.","Sube la resistencia antes que la velocidad, sin rebotar."],{holdSec:900});
b("swimming","Banco de natación","natación en seco|swim bench|vasa","espalda,triceps>core,delt_posterior","maquina","cardio",
  ["Acuéstate boca abajo en el carro, con los brazos estirados al frente y las manos en los agarres.","Tira de las manos hacia la cadera con los codos altos, como en la brazada.","Vuelve despacio al frente, con el abdomen firme."],{holdSec:300,dif:2});
b("jump-rope","Saltar lazo","saltar cuerda|saltar la soga|comba|lazo","gemelo>cuadriceps,core,antebrazo","","cardio",
  ["Codos cerca del cuerpo: el lazo lo mueven las muñecas, no los brazos.","Salta bajito, sobre la punta de los pies y con las rodillas sueltas.","Por ratos: 30 a 60 segundos de salto y otro tanto de descanso."],{holdSec:300,mat:"Lazo",dif:2});
b("assault-bike","Bicicleta de aire","assault bike|air bike|bicicleta con ventilador","cuadriceps>isquios,gluteo,delt_anterior,espalda","maquina","cardio",
  ["Ajusta el sillín para que la rodilla quede apenas flexionada abajo.","Pedalea mientras empujas y tiras de las palancas.","Cuanto más fuerte vas, más resistencia pone. Mide el esfuerzo desde el inicio."],{holdSec:600,dif:2});
b("skierg","Máquina de esquí","skierg|esquí|ski erg","espalda,triceps>core,delt_posterior","maquina","cardio",
  ["De pie, toma los agarres arriba, con los brazos algo flexionados.","Tira hacia abajo doblando la cadera y las rodillas, hasta que las manos pasen los muslos.","Vuelve a estirarte hacia arriba y enlaza el siguiente tirón con ritmo."],{dif:2});
b("hiking","Escaladora de pedales","stepper|escaladora con palancas|máquina de pasos","cuadriceps,gluteo>gemelo,isquios","maquina","cardio",
  ["Apoya el pie entero en cada pedal y toma las palancas, con el cuerpo derecho.","Baja un pedal y luego el otro a un ritmo parejo, sin golpear abajo.","No descargues el peso en los brazos."]);
b("treadmill-incline-walk","Caminata inclinada en caminadora","caminata en subida|caminadora con inclinación|12-3-30","gluteo,cuadriceps>gemelo,isquios","maquina","cardio",
  ["Sube la inclinación poco a poco, entre 5 y 12 por ciento, a paso de caminata.","Pasos completos, de talón a punta, con el tronco apenas inclinado.","Suelta las barras: si necesitas colgarte, baja la inclinación."],{holdSec:900,dif:2});
b("battle-ropes","Cuerdas de batalla","battle ropes|ondas con cuerda|sogas","delt_anterior>core,espalda,antebrazo","","cardio",
  ["Rodillas algo dobladas, pecho arriba y una punta de la cuerda en cada mano.","Sube y baja los brazos por turnos, rápido, para mandar ondas hasta el anclaje.","Trabaja 20 a 30 segundos y descansa otro tanto."],{holdSec:300,mat:"Cuerdas de batalla",dif:2});

/* ---- flexiones ---- */
ya("incline-push-up","flexiones_inclinadas","flexiones con manos elevadas|lagartijas inclinadas","empuje_h");
b("knee-push-up","Flexiones con rodillas apoyadas","flexiones de rodillas|lagartijas de rodillas|flexiones fáciles","pecho>triceps,delt_anterior","","empuje_h",
  ["Apoya las rodillas y las manos, algo más abiertas que los hombros, con el cuerpo recto de las rodillas a la cabeza.","Baja hasta que el pecho casi toque el piso.","Empuja hasta estirar los brazos, sin dejar la cadera atrás."],{reps:12,rest:60});
b("wide-push-up","Flexiones abiertas","flexiones agarre ancho|lagartijas abiertas","pecho>triceps,delt_anterior","","empuje_h",
  ["En posición de flexión, abre las manos bastante más que los hombros.","Baja el pecho entre las manos, con el cuerpo en línea recta.","Empuja hasta arriba. Si te molesta el hombro, cierra un poco las manos."],{reps:12,rest:60,dif:2});
b("diamond-push-up","Flexiones diamante","flexiones cerradas|lagartijas diamante|flexiones para tríceps","triceps>pecho,delt_anterior","","empuje_h",
  ["En posición de flexión, junta las manos debajo del pecho formando un rombo con pulgares e índices.","Baja con los codos cerca del cuerpo hasta que el pecho casi toque las manos.","Empuja hasta estirar los brazos, sin hundir la cadera."],{dif:2});
b("decline-push-up","Flexiones con pies elevados","flexiones declinadas|lagartijas con pies en banco","pecho>delt_anterior,triceps","","empuje_h",
  ["Apoya los pies en un banco y las manos en el piso, algo más abiertas que los hombros.","Baja en bloque hasta que el pecho casi toque el piso.","Empuja hasta estirar los brazos, con el abdomen apretado."],{mat:"Banco",dif:2});
b("pike-push-up","Flexiones en pica","pike push up|flexiones para hombro|lagartijas en v invertida","delt_anterior>triceps,delt_lateral","","empuje_v",
  ["Desde plancha, camina con los pies hacia las manos y sube la cadera hasta formar una V invertida.","Dobla los codos y baja la cabeza hacia el piso, por delante de las manos.","Empuja hasta estirar los brazos, sin bajar la cadera."],{reps:8,dif:2});
b("feet-elevated-pike-push-up","Flexiones en pica con pies elevados","pica elevada|pike con cajón","delt_anterior>triceps,delt_lateral","","empuje_v",
  ["Apoya los pies en un cajón y las manos en el piso, con la cadera arriba y el tronco casi vertical.","Dobla los codos y baja la cabeza hacia el piso, por delante de las manos.","Empuja hasta estirar los brazos."],{reps:6,mat:"Banco o cajón",dif:3});
b("archer-push-up","Flexiones arquero","archer push up|flexiones a un lado","pecho>triceps,delt_anterior,core","","empuje_h",
  ["En posición de flexión, abre las manos casi el doble que los hombros.","Baja hacia una mano doblando ese codo mientras el otro brazo se queda estirado.","Empuja para volver al centro y baja hacia el otro lado."],{reps:8,dif:3});
b("typewriter-push-up","Flexiones máquina de escribir","typewriter|flexiones de lado a lado","pecho>triceps,delt_anterior,core","","empuje_h",
  ["En posición de flexión, con las manos bien abiertas, baja hacia una mano.","Sin subir, desliza el pecho a ras del piso hasta la otra mano.","Vuelve por el mismo camino y empuja hacia arriba al terminar."],{reps:6,dif:3});
b("explosive-push-up","Flexiones con palmada","flexiones explosivas|flexiones pliométricas|lagartijas con aplauso","pecho>triceps,delt_anterior","","empuje_h",
  ["En posición de flexión, baja con control hasta que el pecho casi toque el piso.","Empuja con fuerza para despegar las manos y da una palmada.","Cae con los codos doblados para amortiguar y enlaza la siguiente."],{reps:6,dif:3});
b("hindu-push-up","Flexiones hindú","hindu push up|dand|flexión en ola","delt_anterior,pecho>triceps,core","","empuje_h",
  ["Empieza con la cadera arriba, en V invertida, y los brazos estirados.","Baja la cabeza y el pecho a ras del piso, pasando entre las manos.","Termina con el pecho arriba y los brazos estirados, y vuelve llevando la cadera atrás y arriba."],{reps:8,dif:2});
b("scapular-push-up","Flexiones escapulares","push up escapular|protracción de escápulas|serrato en plancha","espalda>pecho,delt_anterior,core","","postura",
  ["En plancha alta, con los brazos estirados y el cuerpo en línea recta.","Sin doblar los codos, deja que el pecho baje y junta los omóplatos.","Empuja el piso para separarlos y redondear un poco la espalda alta."]);
b("push-up-shoulder-tap","Flexión con toque de hombro","flexiones con toque|push up shoulder tap","pecho>triceps,core,delt_anterior","","empuje_h",
  ["Haz una flexión completa y sube hasta estirar los brazos.","Arriba, lleva una mano al hombro contrario sin que la cadera se mueva.","Apóyala, haz otra flexión y toca con la otra mano."],{dif:2});
ya("wall-push-up","flexiones_pared","lagartijas en la pared|flexiones de pie","empuje_h");
b("wall-walk","Caminata en la pared","wall walk|subir la pared|escalar la pared","delt_anterior>triceps,core,espalda","wall","empuje_v",
  ["Empieza en plancha, con los pies contra la pared.","Sube los pies por la pared mientras caminas con las manos hacia ella, hasta donde controles.","Baja igual de despacio, sin arquear la espalda. Para antes de cansarte."],{reps:4,dif:3});
b("wall-handstand-push-up","Flexiones de pino en la pared","parada de manos con flexión|handstand push up en pared|flexión vertical","delt_anterior>triceps,delt_lateral,core","wall","empuje_v",
  ["Haz la parada de manos con los talones en la pared y las manos algo más abiertas que los hombros.","Baja despacio hasta que la cabeza roce el piso o un cojín.","Empuja hasta estirar los brazos, con el abdomen apretado."],{reps:5,rest:120,dif:3});
b("handstand-push-up","Flexiones de pino en paralelas bajas","parada de manos con flexión libre|handstand push up","delt_anterior>triceps,delt_lateral,core","pullbar","empuje_v",
  ["Sube a parada de manos sobre las paralelas bajas, con el cuerpo recto y apretado.","Baja despacio, con los codos hacia adelante, hasta que los hombros lleguen a las manos.","Empuja hasta estirar los brazos. Primero domina la versión en la pared."],{reps:4,rest:120,dif:3});
b("chair-dip","Fondos en silla","tríceps en silla|dips en silla","triceps>pecho,delt_anterior","silla","aisla_triceps",
  ["Apoya las manos en el borde de una silla firme, pegada a la pared, y saca la cadera al frente.","Dobla los codos hacia atrás y baja hasta que queden a unos 90 grados.","Empuja hasta estirar los brazos, con los hombros lejos de las orejas."],{reps:10});

/* ---- espalda sin maquinas ---- */
b("doorway-row","Remo en el marco de la puerta","remo en puerta|remo en casa","espalda>biceps,delt_posterior","wall","traccion_h",
  ["Agárrate firme a los dos lados del marco, a la altura del pecho, con los pies cerca de la puerta.","Déjate caer hacia atrás con el cuerpo recto hasta estirar los brazos.","Tira de los codos hacia atrás hasta acercar el pecho al marco."],{reps:12,rest:60});
b("towel-row","Remo isométrico con toalla","remo con toalla|jalar toalla","espalda>biceps,delt_posterior,antebrazo","","traccion_h",
  ["De pie, inclina el torso con la espalda recta y toma una toalla con las manos separadas.","Llévala hacia el abdomen y tira de las puntas hacia afuera, como si la fueras a romper.","Aguanta con los omóplatos juntos, sin dejar de respirar."],{t:"hold",holdSec:20,rest:45,mat:"Toalla"});
b("prone-y-raise","Elevación en Y boca abajo","y raise|trapecio inferior","trapecio_cuello,delt_posterior>espalda","","postura",
  ["Boca abajo, con los brazos estirados arriba de la cabeza y abiertos en Y, los pulgares hacia el techo.","Levanta los brazos del piso apretando la espalda alta.","Aguanta un segundo y baja despacio, con la frente cerca del piso."]);
b("prone-t-raise","Elevación en T en banco con mancuernas","t raise|pájaros en banco|vuelos posteriores acostado","delt_posterior>espalda,trapecio_cuello","mancuerna","aisla_hombro",
  ["Acuéstate boca abajo en un banco algo inclinado, con las mancuernas colgando.","Abre los brazos a los lados, casi rectos, hasta la línea de los hombros.","Aprieta los omóplatos un segundo y baja despacio."],{mat:"Banco"});
b("superman","Superman","extensión de espalda en el piso|lumbares en el piso","lumbar>gluteo,espalda","","lumbar",
  ["Boca abajo, con los brazos estirados al frente.","Levanta a la vez el pecho, los brazos y las piernas, apretando los glúteos.","Baja despacio. Sube poco y mira al piso para no forzar el cuello."]);
b("superman-hold","Superman sostenido","superman isométrico|lumbares isométrico","lumbar>gluteo,espalda","","lumbar",
  ["Boca abajo, con los brazos estirados al frente.","Levanta el pecho, los brazos y las piernas, y quédate ahí.","Respira normal y aguanta sin forzar el cuello."],{t:"hold",holdSec:20,rest:45});
b("reverse-snow-angel","Ángel boca abajo","reverse snow angel|ángel de nieve inverso","espalda,delt_posterior>trapecio_cuello,lumbar","","postura",
  ["Boca abajo, con los brazos estirados arriba de la cabeza y despegados del piso.","Llévalos en arco por los lados hacia la cadera, sin que toquen el piso.","Vuelve por el mismo camino, despacio."],{reps:10});
b("dead-hang","Colgado pasivo en barra","colgarse de la barra|dead hang|suspensión","antebrazo>espalda","pullbar","antebrazo",
  ["Agárrate a la barra al ancho de los hombros y deja colgar el cuerpo con los brazos estirados.","Suelta los hombros y respira hondo.","Aguanta y baja apoyando los pies, sin soltarte de golpe."],{t:"hold",sets:3,holdSec:20,rest:60});
b("active-hang","Colgado activo en barra","active hang|suspensión activa","espalda>antebrazo,trapecio_cuello","pullbar","postura",
  ["Cuélgate de la barra al ancho de los hombros, con los brazos estirados.","Baja los hombros, lejos de las orejas, y saca un poco el pecho sin doblar los codos.","Aguanta ahí, con el abdomen firme."],{t:"hold",sets:3,holdSec:20,rest:60});
ya("scapular-pull-up","colgado_escapular","dominada escapular|retracción escapular colgado","postura");
b("negative-pull-up","Dominadas negativas","dominada excéntrica|bajada de dominada","espalda>biceps,antebrazo","pullbar","traccion_v",
  ["Súbete a un banco para empezar arriba, con la barbilla por encima de la barra.","Baja lo más lento que puedas, unos cinco segundos, hasta estirar los brazos.","Vuelve a subirte al banco para la siguiente. Sirven para llegar a tu primera dominada."],{reps:5,dif:2});
b("commando-pull-up","Dominadas comando","commando pull up|dominada de lado a la barra","espalda,biceps>core,antebrazo","pullbar","traccion_v",
  ["Ponte de lado, debajo de la barra, y tómala con una mano delante de la otra.","Sube llevando la cabeza a un lado de la barra hasta tocarla con el hombro.","Baja con control y en la siguiente ve al otro lado."],{reps:6,dif:3});
b("l-sit-pull-up","Dominadas en L","l sit pull up|dominadas con piernas al frente","espalda,core>biceps,flexor_cadera","pullbar","traccion_v",
  ["Cuélgate de la barra y sube las piernas rectas al frente, hasta la horizontal.","Tira hasta que la barbilla pase la barra, sin bajar las piernas.","Baja con control. Si no aguantas la L, dobla las rodillas."],{reps:5,dif:3});
b("towel-pull-up","Dominadas con toalla","dominadas de agarre|towel pull up","espalda,antebrazo>biceps","pullbar","traccion_v",
  ["Pasa dos toallas fuertes por la barra y toma las puntas de cada una con una mano.","Tira hasta que la barbilla llegue a la altura de las manos.","Baja con control. Revisa que las toallas no resbalen antes de colgarte."],{reps:5,mat:"Toalla",dif:3});

/* ---- pierna sin maquinas ---- */
ya("bodyweight-squat","sentadilla_aire","sentadilla|sentadilla sin peso|sentadilla con peso corporal|cuclillas|air squat","rodilla");
b("pistol-squat","Sentadilla a una pierna","pistol squat|pistola","cuadriceps,gluteo>core","","rodilla",
  ["De pie sobre una pierna, con la otra estirada al frente y los brazos adelante para equilibrarte.","Baja despacio, con el talón pegado al piso, hasta donde controles.","Sube empujando con todo el pie. Termina un lado y cambia."],{t:"reps_side",reps:5,dif:3});
b("assisted-pistol-squat","Sentadilla a una pierna con apoyo","pistol asistida|pistola con ayuda","cuadriceps,gluteo>core","","rodilla",
  ["Agárrate a un apoyo firme, a la altura de la cadera, y estira una pierna al frente.","Baja despacio sobre la otra, con el talón pegado al piso.","Sube empujando con el pie y ayúdate con las manos solo lo justo. Cambia de lado."],{t:"reps_side",reps:8,mat:"Apoyo firme",dif:2});
b("shrimp-squat","Sentadilla camarón con apoyo","shrimp squat|sentadilla con pierna atrás","cuadriceps>gluteo","","rodilla",
  ["De pie sobre una pierna, con la otra doblada hacia atrás y una mano en un poste o en la pared.","Baja hasta que la rodilla de atrás quede cerca del piso, con el pecho arriba.","Sube empujando con el pie de adelante. Termina un lado y cambia."],{t:"reps_side",reps:6,mat:"Apoyo firme",dif:3});
b("cossack-squat","Sentadilla cosaca","cossack squat|sentadilla lateral profunda","aductores,cuadriceps>gluteo","","zancada",
  ["Abre bien los pies y junta las manos al frente.","Baja sobre una pierna con el talón apoyado, mientras la otra queda estirada con la punta hacia arriba.","Vuelve al centro y baja hacia el otro lado."],{t:"reps",dif:2});
b("sissy-squat","Sentadilla sissy en banco","sissy squat|sissy","cuadriceps>","banco","aisla_cuadriceps",
  ["Engancha los pies en el banco para sissy, con las pantorrillas contra la almohadilla y los brazos cruzados.","Déjate ir hacia atrás doblando las rodillas, con el tronco y los muslos en línea.","Sube apretando los cuádriceps. Baja solo hasta donde las rodillas no molesten."],{reps:10,mat:"Banco para sissy",dif:3});
b("forward-lunge","Zancada al frente","desplante al frente|estocada al frente|lunge sin peso","cuadriceps,gluteo>isquios","","zancada",
  ["De pie, con los pies al ancho de la cadera.","Da un paso largo al frente y baja recto hasta que la rodilla de atrás casi toque el piso.","Empuja con el pie de adelante para volver. Termina un lado y cambia."]);
b("lateral-lunge","Zancada lateral","desplante lateral|estocada de lado sin peso","aductores,cuadriceps>gluteo","","zancada",
  ["De pie con las piernas bien abiertas y las manos juntas al frente.","Lleva la cadera atrás y hacia un lado, doblando esa rodilla y estirando la otra pierna.","Vuelve al centro y ve hacia el otro lado, con los pies enteros en el piso."],{t:"reps"});
b("curtsy-lunge","Zancada cruzada","reverencia|curtsy sin peso","gluteo>cuadriceps,aductores","","zancada",
  ["De pie, con las manos juntas al frente.","Lleva un pie atrás y cruzado por detrás del otro, y baja como en una reverencia.","Empuja con el pie de adelante para volver, con la cadera mirando al frente. Termina un lado y cambia."]);
b("skater-squat","Sentadilla patinador","skater squat|sentadilla a una pierna inclinado","gluteo,cuadriceps>core","","rodilla",
  ["De pie sobre una pierna, inclina un poco el torso y lleva la otra atrás sin apoyarla.","Baja la cadera hasta que la rodilla de atrás quede cerca del piso.","Sube empujando con el pie apoyado. Termina un lado y cambia."],{t:"reps_side",reps:8,dif:3});
b("single-leg-box-squat","Sentadilla a una pierna al cajón","sentadilla al cajón a una pierna|pistol al banco","cuadriceps,gluteo>core","","rodilla",
  ["De pie delante de un cajón, sobre una pierna, con la otra estirada al frente.","Baja despacio hasta sentarte suave en el borde.","Sube sin impulso, empujando con todo el pie. Un cajón más alto es más fácil. Cambia de lado."],{t:"reps_side",reps:8,mat:"Banco o cajón",dif:2});
b("step-down","Bajada controlada del cajón","step down|bajar escalón","cuadriceps>gluteo","","zancada",
  ["Apoya un pie entero en un cajón bajo y deja el otro libre al lado.","Baja despacio hasta rozar el piso con el pie libre, sin apoyarte en él.","Sube con la pierna del cajón, con la rodilla en línea con el pie. Termina un lado y cambia."],{mat:"Escalón o cajón"});
ya("calf-raise","elevacion_talones_pie","pantorrilla de pie|gemelos sin peso|puntas de pie","gemelo");
b("single-leg-calf-raise","Elevación de talón a una pierna","pantorrilla a una pierna|gemelo unilateral","gemelo>","","gemelo",
  ["De pie sobre una pierna, con una mano en un apoyo para no perder el equilibrio.","Sube el talón todo lo que puedas y aprieta un segundo.","Baja despacio hasta el piso. Termina un lado y cambia."],{t:"reps_side",sets:3,reps:12,mat:"Apoyo firme"});
b("glute-bridge-march","Puente de glúteo con marcha","puente marchando|puente alterno","gluteo,core>isquios","","aisla_gluteo",
  ["Boca arriba, sube la cadera hasta alinear tronco y muslos.","Sin bajar la cadera, levanta una rodilla hacia el pecho.","Apoya el pie y levanta la otra. Si la cadera se cae, haz menos."],{reps:12,dif:2});
b("frog-pump","Puente de glúteo en rana","frog pump|rana","gluteo>aductores","","aisla_gluteo",
  ["Boca arriba, junta las plantas de los pies cerca del cuerpo y deja abrir las rodillas.","Sube la cadera apretando los glúteos.","Baja sin apoyarte del todo y repite con ritmo corto."],{reps:20});
b("donkey-kick","Patada de glúteo en cuatro apoyos","patada de burro|donkey kick|patada trasera en el piso","gluteo>isquios,core","","aisla_gluteo",
  ["Apoya manos y rodillas, con la espalda recta y el abdomen firme.","Con la rodilla doblada, empuja el talón hacia el techo hasta alinear el muslo con el tronco.","Baja despacio, sin arquear la espalda. Termina un lado y cambia."],{t:"reps_side"});
b("fire-hydrant","Abducción en cuatro apoyos","hidrante|fire hydrant|apertura de cadera en el piso","gluteo>core","","aisla_gluteo",
  ["Apoya manos y rodillas, con la espalda recta.","Con la rodilla doblada, abre la pierna hacia el lado hasta donde no se gire la cadera.","Baja despacio. Termina un lado y cambia."],{t:"reps_side"});
b("clamshell","Almeja con banda","clamshell|concha|almejas","gluteo>","banda","aisla_gluteo",
  ["De lado, apoyado en el codo, con las rodillas dobladas, los pies juntos y la banda por encima de las rodillas.","Abre la rodilla de arriba sin separar los pies ni girar la cadera.","Baja despacio. También sirve sin banda. Termina un lado y cambia."],{t:"reps_side"});
b("hip-airplane","Avión de cadera con apoyo","hip airplane|avión|rotación de cadera a una pierna","gluteo>core,isquios","","equilibrio",
  ["De pie sobre una pierna, con una mano en un poste, inclina el torso y lleva la otra pierna atrás.","Abre la cadera girando el cuerpo hacia el lado libre y luego ciérrala hacia el piso.","Muévete lento, sin que la rodilla de apoyo se meta. Cambia de lado."],{t:"reps_side",reps:6,mat:"Apoyo firme",dif:3});
b("side-lying-hip-abduction","Abducción de cadera apoyado en el codo","elevación lateral de pierna|abductores en el piso|abducción de cadera acostado de lado","gluteo>core","","aisla_gluteo",
  ["De lado, apoyado en el codo, con las piernas estiradas una sobre otra.","Sube la pierna de arriba con la punta del pie mirando al frente, no al techo.","Baja despacio, sin apoyarla del todo. Termina un lado y cambia."],{t:"reps_side"});
b("side-lying-leg-raise","Elevación de pierna acostado de lado","abductores acostado|levantar pierna de lado","gluteo>","","aisla_gluteo",
  ["Acostado de lado, con la cabeza sobre la mano y las piernas estiradas.","Sube la pierna de arriba hasta donde no se mueva la cadera.","Baja despacio. Termina un lado y cambia."],{t:"reps_side"});
b("lying-hamstring-walkout","Curl femoral en suspensión","curl femoral en trx|isquios en trx|trx hamstring curl","isquios>gluteo,core","","aisla_isquios",
  ["Boca arriba, con los talones en las correas y la cadera despegada del piso.","Dobla las rodillas y trae los talones hacia los glúteos, con la cadera arriba.","Estira las piernas despacio, sin apoyar la cadera."],{reps:10,mat:"Correas de suspensión",dif:2});
b("towel-hamstring-curl","Estiramiento de isquios acostado con toalla","isquios con toalla|femoral acostado con correa|estiramiento de pierna recta","isquios>gemelo","","estiramiento",
  ["Boca arriba, pasa una toalla por la planta de un pie y estira esa pierna hacia el techo.","Tira suave de la toalla hasta sentir el estiramiento detrás del muslo, con la otra pierna en el piso.","Respira y aguanta sin rebotar. Cambia de lado."],{t:"hold_side",mat:"Toalla"});
b("stability-ball-hamstring-curl","Encogimiento de rodillas con pelota","rodillas al pecho con pelota|pica en pelota|jackknife|ball knee tuck","core>flexor_cadera,delt_anterior","","core",
  ["En plancha alta, con los pies o las espinillas sobre la pelota.","Lleva la pelota hacia las manos doblando las rodillas y subiendo la cadera.","Vuelve despacio a la plancha, sin hundir la espalda."],{reps:10,mat:"Pelota de estabilidad",dif:3});

/* ---- con banda ---- */
ya("banded-glute-bridge","puente_gluteo_banda","puente con banda|elevación de cadera con banda","aisla_gluteo");
b("banded-hip-thrust","Empuje de cadera con banda (hip thrust)","hip thrust con banda|empuje de cadera con banda|elevación de cadera en banco con banda","gluteo>isquios","banda","cadera",
  ["Apoya la espalda alta en el banco y pasa la banda sobre la cadera, bien sujeta a los lados.","Empuja con los talones hasta alinear tronco y muslos.","Aprieta los glúteos un segundo y baja con control."],{reps:15,rest:60,mat:"Banco",antes:"Hip thrust con banda"});
b("banded-frog-pump","Puente en mesa con banda","mesa invertida con banda|puente con manos atrás","gluteo>isquios,delt_posterior","banda","aisla_gluteo",
  ["Siéntate con las manos apoyadas atrás, los pies en el piso y la banda por encima de las rodillas.","Sube la cadera hasta que el tronco y los muslos queden en línea, empujando las rodillas hacia afuera.","Baja despacio, sin sentarte del todo."],{reps:12});
b("banded-clamshell","Almeja con banda y pie elevado","almeja con pierna en el aire|clamshell elevado","gluteo>","banda","aisla_gluteo",
  ["De lado, apoyado en el codo, con las rodillas dobladas y la banda por encima de las rodillas.","Sube la pierna de arriba separando también el pie, sin girar la cadera hacia atrás.","Baja despacio, con tensión en la banda. Termina un lado y cambia."],{t:"reps_side",dif:2});
b("banded-lateral-walk","Caminata lateral con banda","pasos laterales con banda|lateral walk","gluteo>cuadriceps","banda","aisla_gluteo",
  ["Pon la banda en los tobillos y baja a media sentadilla, con las manos al frente.","Da pasos cortos hacia un lado, sin juntar los pies ni soltar la banda.","Haz el mismo número de pasos hacia el otro lado."],{t:"reps_side",reps:12});
b("banded-monster-walk","Caminata del monstruo con banda","monster walk|caminata diagonal con banda","gluteo>cuadriceps","banda","aisla_gluteo",
  ["Pon la banda por encima de las rodillas y baja a media sentadilla.","Camina al frente en diagonal, con pasos anchos, sin que las rodillas se metan.","Devuélvete caminando hacia atrás."],{reps:20});
b("banded-squat","Sentadilla con banda","sentadilla con liga|squat con banda","cuadriceps>gluteo","banda","rodilla",
  ["Pisa la banda con los pies al ancho de los hombros y lleva los extremos a la altura de los hombros.","Baja la cadera entre las piernas, con el pecho arriba.","Sube contra la banda hasta quedar derecho."],{reps:15,rest:60});
b("banded-donkey-kick","Patada de glúteo en cuatro apoyos con banda","patada de burro con banda|donkey kick con banda","gluteo>isquios,core","banda","aisla_gluteo",
  ["Apoya manos y rodillas, con la banda por encima de las rodillas.","Con la rodilla doblada, empuja el talón hacia el techo sin arquear la espalda.","Baja despacio, aguantando la banda. Termina un lado y cambia."],{t:"reps_side",reps:12});
b("banded-fire-hydrant","Abducción en cuatro apoyos con banda","hidrante con banda|fire hydrant con banda","gluteo>core","banda","aisla_gluteo",
  ["Apoya manos y rodillas, con la banda por encima de las rodillas.","Abre la pierna doblada hacia el lado, sin girar la cadera.","Baja despacio, aguantando la banda. Termina un lado y cambia."],{t:"reps_side",reps:12});
b("banded-kickback","Patada de glúteo de pie con banda","patada trasera con banda|kickback con banda","gluteo>isquios","banda","aisla_gluteo",
  ["Ancla la banda abajo, pásala por un tobillo y apoya una mano al frente, con el torso algo inclinado.","Lleva la pierna recta hacia atrás hasta apretar el glúteo.","Vuelve despacio, sin arquear la espalda. Termina un lado y cambia."],{t:"reps_side"});
ya("banded-standing-hip-abduction","abduccion_banda","abductores con banda|apertura de pierna con banda","aisla_gluteo");
b("banded-seated-hip-abduction","Abducción sentado con banda","abrir rodillas con banda|abductores en silla","gluteo>","banda","aisla_gluteo",
  ["Siéntate en el borde de una silla, con la banda por encima de las rodillas y los pies en el piso.","Abre las rodillas hacia afuera hasta donde llegues y aprieta un segundo.","Cierra despacio, sin que la banda te gane."],{reps:20,mat:"Silla"});
ya("band-pull-apart","banda_pull_apart","pull apart|separar la banda|aperturas de espalda con banda","postura");
ya("platysma-jaw-tension","mandibula_platisma","platisma|tensar el cuello|platysma","postura");
ya("jaw-mobility","tmj_mandibula","abrir la boca|articulación de la mandíbula|jaw mobility","postura");
ya("tongue-posture","mewing_lengua","mewing|lengua en el paladar|tongue posture","postura");
ya("face-yoga","face_yoga","ejercicios de cara|gimnasia facial|face yoga","postura");
ya("wall-angel","wall_angels","ángeles de pared|deslizamientos en la pared|wall slides","movilidad");
b("banded-face-pull","Jalón a la cara con banda","face pull con banda|tirón a la cara con banda","delt_posterior>espalda,trapecio_cuello","banda","postura",
  ["Ancla la banda a la altura de la cara y aléjate hasta tensarla.","Tira hacia la cara con los codos altos, separando las manos.","Aprieta un segundo y vuelve despacio."],{sets:3,reps:15});
b("banded-row","Remo de pie con banda","remo con liga|remo con banda anclada","espalda>biceps,delt_posterior","banda","traccion_h",
  ["Ancla la banda a la altura del pecho o más abajo, toma las puntas y aléjate hasta tensarla.","Tira de los codos hacia atrás hasta que las manos lleguen a las costillas.","Vuelve despacio hasta estirar los brazos, sin que la banda te jale."],{reps:15,rest:60});
b("banded-lat-pulldown","Jalón al pecho con banda","jalón con liga|dorsales con banda","espalda>biceps","banda","traccion_v",
  ["Ancla la banda arriba, siéntate debajo y toma una punta en cada mano con los brazos estirados.","Lleva los codos hacia abajo, a los lados, hasta que las manos queden junto a los hombros.","Sube despacio hasta estirar los brazos."],{reps:15,rest:60});
ya("banded-pallof-press","pallof_banda","antirrotación con banda","core");
b("banded-woodchop","Leñador con banda de abajo hacia arriba","woodchop con banda|giro con banda","core>delt_anterior,espalda","banda","core",
  ["Ancla la banda abajo y ponte de lado, tomándola con las dos manos junto a la cadera.","Sube las manos en diagonal hasta el hombro contrario, girando el tronco y los pies.","Vuelve despacio por la misma línea. Termina un lado y cambia."],{t:"reps_side"});
b("banded-dead-bug","Bicho muerto con banda (dead bug)","dead bug con banda|bicho muerto con banda","core>flexor_cadera","banda","core",
  ["Boca arriba, sujeta la banda con las manos hacia el techo y pásala por la planta de los pies, con las rodillas a 90 grados.","Pega la espalda baja al piso y estira una pierna contra la banda.","Vuelve y cambia de pierna, sin despegar la espalda baja."],{reps:16,dif:2,antes:"Dead bug con banda"});

/* ---- abdomen en el piso ---- */
b("hollow-body-hold","Barquito sostenido","hollow hold|hollow body|posición hueca","core>flexor_cadera","","core",
  ["Boca arriba, pega la espalda baja al piso y estira brazos y piernas.","Levanta los hombros y las piernas unos centímetros, como un barco.","Aguanta respirando. Si la espalda se despega, sube más las piernas o dobla las rodillas."],{t:"hold",holdSec:20,dif:2});
b("hollow-rock","Barquito con balanceo","hollow rock|mecedora","core>flexor_cadera","","core",
  ["Ponte en barquito: espalda baja pegada al piso, brazos y piernas estirados y en el aire.","Balancéate adelante y atrás sin cambiar la forma del cuerpo.","Balanceos cortos. Si se rompe la posición, para."],{reps:15,dif:3});
b("v-up","Abdominales en V","v ups|navajas|abdominal navaja","core>flexor_cadera","","core",
  ["Boca arriba, con brazos y piernas estirados.","Sube a la vez el tronco y las piernas hasta tocarte los pies, en forma de V.","Baja despacio, sin dejar caer las piernas."],{reps:10,dif:3});
b("flutter-kick","Patada de tijera","flutter kicks|tijeras|aleteo de piernas","core>flexor_cadera","","core",
  ["Recuéstate apoyado en los codos, con las piernas estiradas y despegadas del piso.","Sube una pierna mientras baja la otra, con movimientos cortos.","La espalda baja no se arquea. Si te molesta, sube más las piernas."],{reps:30});
b("lying-leg-raise","Elevación de piernas acostado","elevación de piernas en el piso|abdomen inferior|leg raise","core>flexor_cadera","","core",
  ["Boca arriba, con las piernas estiradas y las manos a los lados.","Sube las piernas juntas hasta la vertical.","Baja despacio y para antes de que la espalda baja se despegue del piso."],{dif:2});
b("toe-touch","Tocar las puntas de los pies de pie","toe touch|flexión adelante de pie|tocarse los pies","isquios>lumbar","","movilidad",
  ["De pie, estira los brazos hacia arriba.","Baja doblando la cadera, con las rodillas casi rectas, y lleva las manos hacia los pies.","Sube despacio, enrollando la espalda desde abajo. No rebotes."],{reps:12});
b("heel-tap","Toques de talón","heel taps|toque de tobillos|oblicuos en el piso","core>","","core",
  ["Boca arriba, con las rodillas dobladas, despega un poco los hombros del piso.","Inclínate hacia un lado hasta tocar ese talón con la mano.","Ve al otro lado, sin bajar los hombros ni tirar del cuello."],{reps:20});
b("plank-shoulder-tap","Plancha con toque de hombro","shoulder taps|toque de hombros en plancha","core>delt_anterior,pecho","","core",
  ["En plancha alta, con los pies algo separados.","Lleva una mano al hombro contrario sin que la cadera se mueva.","Apóyala y cambia de mano. Más lento es más difícil."],{reps:20,dif:2});
b("plank-jack","Plancha con apertura de piernas","plank jacks|plancha saltando","core>gluteo,delt_anterior","","core",
  ["En plancha alta, con los pies juntos y el cuerpo en línea recta.","Abre los pies con un salto corto y ciérralos con otro.","La cadera no sube ni baja. Si prefieres sin salto, abre un pie a la vez."],{reps:20,dif:2});
b("bear-plank","Plancha del oso","bear plank|oso sostenido|cuadrupedia sostenida","core>cuadriceps,delt_anterior","","core",
  ["Apoya las manos debajo de los hombros y las rodillas debajo de la cadera.","Despega las rodillas unos centímetros del piso, con la espalda plana.","Aguanta respirando, sin subir la cadera."],{t:"hold",holdSec:20});
b("bear-crawl","Caminata del oso","bear crawl|gateo del oso","core>delt_anterior,cuadriceps","","core",
  ["Apoya manos y pies, con las rodillas dobladas y cerca del piso.","Avanza moviendo a la vez la mano y el pie contrarios, con pasos cortos.","Mantén la cadera baja y la espalda plana."],{t:"hold",holdSec:30,rest:60,dif:2});
b("crab-walk","Caminata del cangrejo","crab walk|cangrejo","triceps>gluteo,core,delt_posterior","","core",
  ["Siéntate, apoya las manos atrás y los pies adelante, y despega la cadera.","Camina moviendo a la vez la mano y el pie contrarios.","No dejes caer la cadera ni encojas los hombros."],{t:"hold",holdSec:30,rest:60});
b("inchworm","Gusano","inchworm|oruga|caminata de manos","core,isquios>delt_anterior,pecho","","movilidad",
  ["De pie, dobla la cadera y apoya las manos cerca de los pies, con las piernas casi rectas.","Camina con las manos hacia adelante hasta quedar en plancha.","Acerca los pies a las manos con pasos cortos y levántate."],{reps:8,rest:30});
b("l-sit-hold","L sostenida en paralelas","l sit|escuadra","core>triceps,flexor_cadera","pullbar","core",
  ["Apóyate en las paralelas con los brazos estirados y los hombros abajo.","Sube las piernas rectas al frente hasta la horizontal.","Aguanta sin balancearte. Para empezar, dobla las rodillas."],{t:"hold",holdSec:10,rest:60,dif:3});
b("seated-knee-tuck","Elevación de rodillas en paralelas","rodillas al pecho en paralelas|knee raise en paralelas","core>flexor_cadera,triceps","pullbar","core",
  ["Sostente en las paralelas con los brazos estirados y las piernas colgando.","Sube las rodillas hacia el pecho, enrollando la pelvis al final.","Estira las piernas y baja despacio, sin balancearte."],{reps:10,dif:2});
b("side-plank-hip-dip","Plancha lateral con bajada de cadera","hip dips|bajadas de cadera|oblicuos en plancha lateral","core>gluteo,delt_lateral","","core",
  ["Ponte en plancha lateral, con el codo debajo del hombro.","Baja la cadera hasta casi tocar el piso.","Súbela un poco más arriba de la línea recta. Termina un lado y cambia."],{t:"reps_side",dif:2});
b("copenhagen-plank","Plancha Copenhague","copenhagen|plancha para aductores|plancha lateral en banco","aductores,core>gluteo","banco","aductores",
  ["De lado, apoya el codo debajo del hombro y la pierna de arriba sobre un banco.","Sube la cadera hasta alinear el cuerpo, empujando el banco con esa pierna.","Aguanta y cambia de lado. Más fácil: apoya la rodilla en vez del pie."],{t:"hold_side",holdSec:15,rest:60,dif:3});
b("dragon-flag","Bandera del dragón","dragon flag","core>espalda,gluteo,flexor_cadera","banco","core",
  ["Boca arriba, agárrate firme de un soporte detrás de la cabeza.","Sube el cuerpo recto hasta quedar apoyado en la espalda alta, no en el cuello.","Baja lo más lento que puedas, sin doblar la cadera. Solo si ya dominas otros de abdomen."],{reps:5,rest:90,mat:"Soporte firme",dif:3});

/* ---- saltos y acondicionamiento: van por repeticiones ---- */
b("burpee","Burpees","burpee|burpi|lagartija con salto","cuadriceps,pecho>core,delt_anterior,triceps,gluteo","","rodilla",
  ["De pie, baja a cuclillas y apoya las manos en el piso.","Lleva los pies atrás hasta quedar en plancha.","Vuelve los pies a las manos y salta con los brazos arriba, cayendo suave."],{reps:10,rest:60,dif:2});
b("half-burpee","Medio burpee","burpee sin salto|half burpee","cuadriceps,core>delt_anterior","","rodilla",
  ["De pie, baja a cuclillas y apoya las manos en el piso.","Lleva los pies atrás hasta la plancha, juntos o uno a la vez, y tráelos de vuelta.","Levántate sin saltar."],{reps:10,rest:60});
b("squat-thrust","Cuclillas a plancha","squat thrust|burpee de piso","core>cuadriceps,delt_anterior","","core",
  ["En cuclillas, con las manos apoyadas en el piso por fuera de los pies.","Lleva los pies atrás con un salto hasta quedar en plancha.","Tráelos de vuelta sin despegar las manos. La cadera no se hunde."],{reps:12,dif:2});
ya("high-knees","marcha_sitio","rodillas arriba|skipping|trote en el puesto|high knees","cardio");
b("jumping-jack","Saltos de tijera","jumping jacks|payasos|saltos de payaso|saltos abriendo","gemelo>delt_lateral,cuadriceps,gluteo","","cardio",
  ["De pie, con los pies juntos y los brazos a los lados.","Salta abriendo los pies mientras subes los brazos por los lados.","Salta para volver, cayendo suave. Sin salto: abre un pie a la vez."],{holdSec:60});
b("skater-hop","Saltos de patinador","skaters|patinador|saltos laterales","gluteo,cuadriceps>gemelo,core","","zancada",
  ["De pie sobre una pierna, con la rodilla algo doblada y el torso inclinado.","Salta hacia el lado y cae sobre la otra pierna, llevando la libre por detrás.","Frena la caída un segundo y vuelve al otro lado."],{t:"reps",reps:20,rest:60,dif:2});
b("lateral-shuffle","Desplazamiento lateral","lateral shuffle|pasos laterales rápidos","cuadriceps,gluteo>aductores,gemelo","","cardio",
  ["Baja a media sentadilla, con el peso en la punta de los pies.","Muévete hacia un lado con pasos rápidos, sin cruzar los pies.","Frena, toca el piso si quieres, y devuélvete."],{holdSec:120});
b("fast-feet","Pasos rápidos en escalera de agilidad","escalera de coordinación|fast feet|pies rápidos","gemelo>cuadriceps","","cardio",
  ["Pon la escalera en el piso y párate en un extremo, con las rodillas algo dobladas.","Pisa cada cuadro con los dos pies, uno detrás de otro, sobre la punta.","Primero sin pisar la cuerda, después más rápido."],{holdSec:180,mat:"Escalera de agilidad"});
b("sprawl","Caída a plancha (sprawl)","sprawl|caída de lucha|burpee con cadera abajo","core,cuadriceps>delt_anterior,pecho","","rodilla",
  ["Desde una postura baja, apoya las manos en el piso.","Lanza las piernas atrás y deja que la cadera baje cerca del piso.","Trae los pies por fuera de las manos y vuelve a la postura baja."],{reps:10,rest:60,dif:2,antes:"Sprawl"});
b("seal-jack","L en paralelas abriendo piernas","escuadra con apertura|l sit con apertura","core>flexor_cadera,aductores,triceps","pullbar","core",
  ["Sostente en las paralelas con los brazos estirados y las piernas al frente.","Abre las piernas hacia los lados sin bajarlas.","Ciérralas y repite. Si no aguantas la L, dobla las rodillas."],{reps:8,rest:60,dif:3});

/* ---- movilidad y estiramientos ---- */
ya("cat-cow-stretch","gato_camello","gato vaca|cat cow|movilidad de columna","movilidad");
ya("standing-cat-cow","gato_camello_pie","gato vaca de pie|movilidad de columna de pie","movilidad");
ya("arm-circles","circulos_brazos","rotación de hombros|molinos","movilidad");
b("worlds-greatest-stretch","Zancada con giro de tronco","el mejor estiramiento del mundo|estiramiento completo|world's greatest stretch","gluteo,espalda>isquios,aductores","","movilidad",
  ["Da un paso largo al frente y apoya la mano del lado contrario en el piso, junto al pie.","Lleva el otro codo hacia el pie de adelante.","Gira el tronco y sube ese brazo hacia el techo, siguiéndolo con la mirada. Termina un lado y cambia."],{t:"reps_side",reps:6});
ya("leg-swings-stretch","balanceo_pierna_frontal","balanceo de piernas|leg swings|péndulo","movilidad");
ya("standing-hip-hinge","bisagra_cadera_pie","bisagra sin peso|hip hinge|buenos días sin barra","cadera");
ya("side-leg-swing","balanceo_pierna_lateral","balanceo lateral|balanceo de piernas de lado|lateral leg swings","movilidad");
b("torso-twist-stretch","Giro ruso con disco","russian twist con disco|giros con disco","core>flexor_cadera","mancuerna","core",
  ["Sentado, con las rodillas dobladas, inclina el torso hacia atrás con la espalda recta y sujeta un disco con las dos manos.","Gira el tronco y lleva el disco hacia un lado con los brazos casi rectos.","Vuelve al centro y gira al otro lado."],{reps:20,mat:"Disco",dif:2});
ya("doorway-chest-stretch","pec_puerta","estiramiento de pecho|pectoral en el marco","estiramiento");
ya("rack-chest-opener","apertura_toracica_rack","estiramiento de pecho en barra|abrir el pecho en la barra","movilidad");
b("childs-pose","Postura del niño","child's pose|balasana|estiramiento de espalda","espalda>lumbar,gluteo","","estiramiento",
  ["De rodillas, siéntate sobre los talones y lleva el pecho hacia los muslos.","Estira los brazos al frente y apoya la frente en el piso.","Respira hondo y deja que la espalda se suelte."],{sets:1,holdSec:45});
ya("kneeling-hip-flexor-stretch","flexor_cadera","psoas|estiramiento de psoas|flexores de cadera","estiramiento");
ya("open-book","open_book","rotación torácica acostado|abrir el libro","movilidad");
ya("neck-mobility","movilidad_cervical","movilidad de cuello|girar el cuello|neck mobility","movilidad");
ya("diaphragmatic-breathing","respiracion_diafragmatica","respirar con el abdomen|respiración abdominal|diaphragmatic breathing","estiramiento");
ya("levator-scapulae-stretch","elevador_escapula","mirar a la axila|levator scapulae stretch","estiramiento");
ya("upper-trap-stretch","trapecio_superior","estirar el trapecio|oreja al hombro|upper trap stretch","estiramiento");
ya("single-leg-balance","equilibrio_unipodal","equilibrio en un pie|pararse en una pierna|single leg balance","equilibrio");
ya("thoracic-extension","extension_toracica","extensión de espalda alta|extensión torácica en rodillo|thoracic extension","movilidad");
ya("legs-up-the-wall","piernas_pared","piernas arriba en la pared|legs up the wall|viparita karani","estiramiento");
b("hamstring-stretch","Estiramiento de isquios con pie elevado","estirar isquios de pie|estiramiento de femoral|estirar la parte de atrás del muslo","isquios>gemelo","","estiramiento",
  ["Apoya un talón en un banco o una barra baja, con la pierna casi recta.","Inclínate desde la cadera, con la espalda larga, hasta sentir el estiramiento detrás del muslo.","Respira y aguanta sin rebotar. Cambia de lado."],{t:"hold_side",mat:"Apoyo firme"});
b("standing-quad-stretch","Estiramiento de cuádriceps de pie","estirar cuádriceps|talón al glúteo","cuadriceps>flexor_cadera","","estiramiento",
  ["De pie sobre una pierna, toma el otro pie y lleva el talón hacia el glúteo.","Junta las rodillas y aprieta el glúteo, sin arquear la espalda.","Aguanta y cambia de lado. Apóyate en la pared si pierdes el equilibrio."],{t:"hold_side"});
b("seated-forward-fold-stretch","Flexión adelante sentado","pinza sentado|estiramiento de isquios sentado|tocar los pies sentado","isquios>lumbar,gemelo","","estiramiento",
  ["Sentado en el piso, con las piernas estiradas y juntas.","Inclínate desde la cadera y lleva las manos hacia los pies, hasta donde llegues.","Respira y aguanta sin rebotar. Dobla un poco las rodillas si tira mucho."]);
b("cross-body-shoulder-stretch","Estiramiento de hombro cruzado","hombro cruzado|estiramiento de deltoides","delt_posterior>espalda","","estiramiento",
  ["Cruza un brazo por delante del pecho, casi recto.","Con el otro brazo, acércalo al cuerpo sin subir el hombro.","Aguanta y cambia de lado."],{t:"hold_side",holdSec:20});
b("wall-calf-stretch","Estiramiento de gemelos en la pared","estirar pantorrilla|estiramiento de pantorrilla","gemelo>","wall","estiramiento",
  ["Apoya las manos en la pared y lleva una pierna atrás, con el talón en el piso.","Dobla la rodilla de adelante hasta sentir el estiramiento en la pantorrilla de atrás.","Aguanta con el talón pegado al piso y cambia de lado."],{t:"hold_side"});
b("butterfly-stretch","Estiramiento de mariposa","mariposa en el piso|aductores sentado en el piso|estirar ingle","aductores>","","estiramiento",
  ["Sentado, junta las plantas de los pies y acércalas al cuerpo.","Deja caer las rodillas a los lados, con la espalda larga.","Respira y aguanta. No empujes las rodillas con fuerza ni rebotes."]);
/* ---- los que solo trae Everkinetic, el origen de los demas dibujos (HU-143) ---- */
b("incline-dumbbell-fly","Aperturas inclinadas con mancuernas","aperturas en banco inclinado|aperturas de pecho superior|incline fly","pecho>delt_anterior","mancuerna","aisla_pecho",
  ["Pon el banco entre 30 y 45 grados y sube las mancuernas sobre el pecho, con las palmas enfrentadas.","Abre los brazos en arco, con los codos algo doblados, hasta sentir el estiramiento en el pecho.","Júntalas arriba por el mismo arco, sin chocarlas."],{mat:"Banco"});
b("decline-dumbbell-fly","Aperturas declinadas con mancuernas","aperturas en banco declinado|aperturas de pecho inferior|decline fly","pecho>delt_anterior","mancuerna","aisla_pecho",
  ["Acuéstate en el banco declinado, con las rodillas dobladas sobre el borde y las mancuernas arriba, palmas enfrentadas.","Abre los brazos en arco hasta la altura del pecho, con los codos algo doblados.","Vuelve a juntarlas arriba. Pide que te alcancen las mancuernas y que te las reciban."],{dif:2});
b("neutral-grip-incline-press","Press inclinado con agarre neutro","press inclinado con palmas enfrentadas|press inclinado con palmas adentro|neutral grip incline press","pecho>delt_anterior,triceps","mancuerna","empuje_h",
  ["Con el banco entre 30 y 45 grados, lleva las mancuernas a los lados del pecho con las palmas enfrentadas.","Empuja hacia arriba hasta estirar los brazos, sin girar las manos.","Baja despacio con los codos cerca del cuerpo. Suele ser más cómodo para el hombro."],{dif:2});
b("one-arm-dumbbell-bench-press","Press de banca a una mano","press de pecho a una mano|press de pecho unilateral|one arm bench press","pecho>triceps,delt_anterior,core","mancuerna","empuje_h",
  ["Acuéstate en el banco con una mancuerna junto al pecho y la otra mano en la cintura.","Empuja hacia arriba hasta estirar el brazo.","Baja con control, sin dejar que el tronco se gire hacia el lado del peso. Cambia de brazo."],{t:"reps_side",dif:2});
b("smith-machine-incline-bench-press","Press inclinado en máquina Smith","press inclinado en smith|pecho superior en smith|inclinado en multipower","pecho>delt_anterior,triceps","maquina","empuje_h",
  ["Centra el banco inclinado para que la barra baje a la parte alta del pecho y pon los topes de seguridad.","Gira la barra para soltarla y bájala con control hasta casi tocar el pecho.","Empuja hasta estirar los brazos y engánchala al terminar."]);
b("dumbbell-pullover","Pullover con mancuerna","pull over con mancuerna|pullover acostado|dumbbell pullover","espalda>pecho,triceps","mancuerna","aisla_espalda",
  ["Acuéstate en el banco y sujeta una mancuerna con las dos manos encima del pecho.","Llévala hacia atrás por encima de la cabeza, con los codos casi rectos, hasta sentir el estiramiento.","Vuelve hasta encima del pecho sin arquear la cintura."],{dif:2});
b("seated-military-press","Press militar sentado con barra","press de hombro sentado con barra|militar sentado|seated military press","delt_anterior>delt_lateral,triceps","barra","empuje_v",
  ["Siéntate con los pies firmes y la barra a la altura de la clavícula, las manos algo más abiertas que los hombros.","Empuja la barra hacia arriba hasta estirar los brazos, apartando un poco la cara para que pase.","Baja con control hasta la clavícula, sin arquear la espalda baja."],{dif:2});
b("cable-shrug","Encogimientos de hombros en polea","trapecios en polea|encogimientos en polea|cable shrug","trapecio_cuello>antebrazo","polea","aisla_hombro",
  ["De pie frente a la polea baja, toma la barra con los brazos estirados.","Sube los hombros hacia las orejas, sin doblar los codos.","Aguanta un segundo arriba y baja despacio. No gires los hombros."],{reps:12});
b("cable-upright-row","Remo al mentón en polea","remo vertical en polea|cable upright row","delt_lateral>trapecio_cuello,biceps","polea","aisla_hombro",
  ["De pie frente a la polea baja, toma la barra con las manos al ancho de los hombros.","Súbela pegada al cuerpo llevando los codos hacia arriba y afuera, solo hasta la altura de los hombros.","Baja con control. Si te molesta el hombro, sube menos."],{reps:12,dif:2});
b("dumbbell-upright-row","Remo al mentón con mancuernas","remo vertical con mancuernas|dumbbell upright row","delt_lateral>trapecio_cuello,biceps","mancuerna","aisla_hombro",
  ["De pie, con una mancuerna en cada mano delante de los muslos y las palmas hacia ti.","Súbelas pegadas al cuerpo llevando los codos hacia afuera, solo hasta la altura de los hombros.","Baja con control. Si te molesta el hombro, sube menos."],{reps:12,dif:2});
b("cable-internal-rotation","Rotación interna de hombro en polea","rotador interno en polea|internal rotation","delt_anterior>pecho","polea","aisla_hombro",
  ["Siéntate de lado a la polea, con el codo pegado al costado y doblado a 90 grados.","Lleva la mano hacia el abdomen girando solo el antebrazo.","Vuelve despacio hacia afuera sin despegar el codo. Usa poco peso y cambia de lado."],{t:"reps_side"});
b("one-arm-dumbbell-shoulder-press","Press de hombro a una mano","press militar a una mano|press de hombro unilateral|one arm shoulder press","delt_anterior>delt_lateral,triceps,core","mancuerna","empuje_v",
  ["De pie, con la mancuerna a la altura del hombro y la otra mano en la cintura.","Empuja hacia arriba hasta estirar el brazo.","Baja con control hasta el hombro, sin inclinar el tronco. Cambia de brazo."],{t:"reps_side",dif:2});
b("seated-cable-rear-delt-raise","Pájaros sentado en poleas bajas","vuelos posteriores sentado en polea|hombro posterior sentado en polea","delt_posterior>espalda,trapecio_cuello","polea","aisla_hombro",
  ["Siéntate en un banco entre dos poleas bajas e inclina el tronco. Toma con cada mano el agarre del lado contrario.","Abre los brazos hacia los lados hasta la altura de los hombros, con los codos algo doblados.","Baja despacio cruzando los cables, sin levantar el tronco."],{mat:"Banco",dif:2});
b("underhand-lat-pulldown","Jalón al pecho con agarre supino","jalón supino|jalón con palmas hacia ti|jalón agarre invertido|reverse grip pulldown","espalda>biceps","maquina","traccion_v",
  ["Toma la barra con las palmas hacia ti y las manos al ancho de los hombros. Ajusta los muslos bajo el rodillo.","Baja la barra a la parte alta del pecho llevando los codos hacia abajo, pegados al cuerpo.","Sube despacio hasta estirar los brazos."]);
b("dumbbell-deadlift","Peso muerto con mancuernas","peso muerto convencional con mancuernas|dumbbell deadlift","gluteo,isquios>lumbar,cuadriceps,antebrazo","mancuerna","cadera",
  ["De pie, con los pies al ancho de la cadera y una mancuerna en cada mano.","Lleva la cadera atrás y dobla algo las rodillas para bajar las mancuernas cerca de las piernas, con la espalda recta.","Empuja el piso y sube hasta quedar derecho, apretando los glúteos."],{rest:120,dif:2});
b("smith-machine-good-morning","Buenos días en máquina Smith","buenos días en smith|bisagra en smith|smith good morning","isquios>lumbar,gluteo","maquina","cadera",
  ["Apoya la barra sobre la parte alta de la espalda, no en el cuello, y suéltala de los ganchos.","Con las rodillas apenas dobladas, lleva la cadera atrás y baja el pecho con la espalda recta.","Para al sentir tirantes los isquios y sube empujando la cadera al frente. Empieza con la barra sola."],{rest:120,dif:3});
b("stability-ball-back-extension","Extensión de espalda sobre la pelota","hiperextensión en pelota|lumbares en pelota|ball back extension","lumbar>gluteo","","lumbar",
  ["De rodillas, apoya el abdomen sobre la pelota y deja caer el pecho hacia adelante.","Sube el pecho hasta que la espalda quede recta, sin echarte más atrás.","Baja despacio, siguiendo la forma de la pelota."],{mat:"Pelota de estabilidad"});
b("barbell-lunge","Zancada con barra","desplante con barra|estocada con barra|barbell lunge","cuadriceps,gluteo>isquios,aductores","barra","zancada",
  ["Con la barra sobre la parte alta de la espalda, da un paso largo al frente.","Baja hasta que la rodilla de atrás casi toque el piso, con el tronco derecho.","Empuja con el pie de adelante para volver. Cambia de pierna."],{t:"reps_side",dif:3});
b("standing-leg-curl","Curl femoral de pie en máquina","femoral de pie|isquios de pie en máquina|standing leg curl","isquios>gemelo","maquina","aisla_isquios",
  ["De pie frente a la máquina, sujétate y pon el tobillo detrás del rodillo.","Dobla la rodilla y lleva el talón hacia el glúteo, sin mover el muslo.","Baja despacio hasta casi estirar la pierna. Cambia de lado."],{t:"reps_side"});
b("barbell-hack-squat","Sentadilla hack con barra","peso muerto por detrás|barbell hack squat","cuadriceps>gluteo,isquios,antebrazo","barra","rodilla",
  ["Con la barra en el piso detrás de los talones, agáchate y tómala con las palmas hacia atrás.","Empuja el piso con todo el pie y sube con la espalda recta, la barra pegada a las piernas.","Baja con control hasta casi tocar el piso."],{dif:3});
b("dumbbell-squat","Sentadilla con mancuernas","sentadilla con dos mancuernas|cuclillas con mancuernas|dumbbell squat","cuadriceps,gluteo>isquios,antebrazo","mancuerna","rodilla",
  ["De pie, con una mancuerna en cada mano a los lados del cuerpo.","Baja como si te sentaras, con el pecho arriba y las rodillas en la línea de los pies.","Empuja el piso con todo el pie y sube hasta quedar derecho."],{dif:2});
b("barbell-box-squat","Sentadilla al banco con barra","sentadilla al cajón con barra|box squat","cuadriceps,gluteo>isquios,lumbar,core","barra","rodilla",
  ["Con la barra sobre la parte alta de la espalda, ponte de pie delante de un banco.","Lleva la cadera atrás y baja hasta tocar el banco, sin dejarte caer ni soltar la tensión.","Sube empujando con todo el pie. El banco marca siempre la misma profundidad."],{mat:"Banco",dif:3});
b("barbell-step-up","Subida al banco con barra","subida al cajón con barra|step up con barra|barbell step up","cuadriceps,gluteo>isquios,gemelo","barra","zancada",
  ["Con la barra sobre la parte alta de la espalda, apoya un pie completo en el banco.","Sube empujando con esa pierna, sin impulsarte con la de abajo.","Baja despacio y con control. Termina un lado y cambia."],{t:"reps_side",mat:"Banco o cajón",dif:3});
b("overhead-squat","Sentadilla con la barra arriba","sentadilla de arranque|sentadilla con barra sobre la cabeza|overhead squat","cuadriceps,gluteo>core,delt_anterior,lumbar","barra","rodilla",
  ["Sujeta la barra por encima de la cabeza con las manos bien abiertas y los brazos rectos.","Baja en sentadilla con el pecho arriba, manteniendo la barra sobre la mitad del pie.","Sube sin que la barra se vaya hacia adelante. Empieza con la barra sola o un palo."],{reps:8,dif:3});
b("wide-stance-squat","Sentadilla sumo con barra","sentadilla abierta con barra|sentadilla de piernas abiertas|wide stance squat","cuadriceps,gluteo,aductores>lumbar,core","barra","rodilla",
  ["Con la barra sobre la parte alta de la espalda, abre los pies más que los hombros, con las puntas hacia afuera.","Baja empujando las rodillas hacia afuera, en la línea de los pies.","Sube apretando los glúteos, con el pecho arriba."],{rest:150,dif:3});
b("zercher-squat","Sentadilla Zercher","sentadilla con la barra en los codos|zercher","cuadriceps,gluteo>core,lumbar,biceps","barra","rodilla",
  ["Sujeta la barra en el pliegue de los codos, con los antebrazos cruzados delante del pecho.","Baja con el pecho arriba, dejando que los codos pasen entre las rodillas o cerca de ellas.","Sube empujando con todo el pie. Una almohadilla en la barra evita que lastime los brazos."],{reps:8,dif:3});
b("bodyweight-standing-leg-curl","Flexión de rodilla de pie en la pared","talón al glúteo de pie|curl femoral sin peso|doblar la rodilla de pie","isquios>gemelo","wall","aisla_isquios",
  ["De pie frente a una pared, apoya una mano a la altura del hombro.","Dobla una rodilla y lleva el talón hacia el glúteo, con las dos rodillas juntas.","Baja despacio y repite. Cambia de pierna."],{t:"reps_side"});
b("seated-barbell-calf-raise","Elevación de gemelos sentado con barra","pantorrilla sentado con barra|sóleo con barra","gemelo>","barra","gemelo",
  ["Siéntate con la punta de los pies en un escalón y la barra sobre los muslos, cerca de las rodillas, con una toalla debajo.","Sube los talones todo lo que puedas y aprieta un segundo.","Baja despacio hasta sentir el estiramiento."],{mat:"Escalón o cajón"});
b("seated-one-leg-calf-raise","Elevación de gemelo sentado a una pierna","pantorrilla sentado a una pierna|gemelo sentado a una pierna","gemelo>","mancuerna","gemelo",
  ["Siéntate con la punta de un pie en un escalón y la mancuerna sobre ese muslo, cerca de la rodilla.","Sube el talón todo lo que puedas y aprieta un segundo.","Baja despacio hasta sentir el estiramiento. Cambia de pierna."],{t:"reps_side",mat:"Escalón o cajón"});
b("band-calf-raise","Elevación de gemelos con banda","pantorrilla con banda|gemelos con banda elástica","gemelo>","banda","gemelo",
  ["Pisa la banda con la punta de los pies y sujeta los extremos a la altura de los hombros.","Sube los talones todo lo que puedas y aprieta un segundo.","Baja despacio, sin que la banda te haga caer de golpe."]);
b("lying-cable-tricep-extension","Press francés en polea","tríceps acostado en polea|rompecráneos en polea|cable skull crusher","triceps>","polea","aisla_triceps",
  ["Acuéstate en un banco con la cabeza hacia la polea baja y sujeta la barra encima de la cara, con los brazos rectos.","Dobla solo los codos y lleva la barra hacia la frente.","Estira los brazos sin mover los codos de su sitio."],{mat:"Banco",dif:2});
b("reverse-grip-tricep-pushdown","Extensión de tríceps en polea con agarre supino","tríceps en polea con palmas hacia arriba|jalón de tríceps invertido|reverse grip pushdown","triceps>antebrazo","polea","aisla_triceps",
  ["De pie frente a la polea alta, toma la barra con las palmas hacia arriba y los codos pegados al costado.","Baja la barra hasta estirar los brazos, moviendo solo los antebrazos.","Sube despacio hasta que los antebrazos pasen de la horizontal."]);
b("seated-barbell-tricep-extension","Copa de tríceps sentado con barra","extensión de tríceps sentado con barra|francés sentado","triceps>","barra","aisla_triceps",
  ["Siéntate con la barra por encima de la cabeza, los brazos rectos y las manos algo juntas.","Baja la barra detrás de la cabeza doblando los codos, que apuntan hacia el techo.","Estira los brazos sin abrir los codos ni arquear la espalda."],{dif:2});
b("smith-machine-close-grip-bench-press","Press cerrado en máquina Smith","press de banca cerrado en smith|tríceps en smith|agarre cerrado en multipower","triceps>pecho,delt_anterior","maquina","empuje_h",
  ["Acuéstate bajo la barra con las manos al ancho de los hombros y pon los topes de seguridad.","Baja la barra a la parte baja del pecho con los codos cerca del cuerpo.","Empuja hasta estirar los brazos y engánchala al terminar."]);
b("tate-press","Press Tate con mancuernas","tate press|press de codos abiertos para tríceps","triceps>pecho","mancuerna","aisla_triceps",
  ["Acuéstate en el banco con las mancuernas encima del pecho, los brazos rectos y las palmas hacia los pies.","Dobla los codos hacia afuera y lleva las mancuernas al centro del pecho.","Estira los brazos por el mismo camino. Empieza con poco peso."],{mat:"Banco",dif:2});
b("machine-tricep-extension","Extensión de tríceps en máquina","tríceps en máquina|máquina de tríceps|tricep extension machine","triceps>","maquina","aisla_triceps",
  ["Siéntate con los codos apoyados en la almohadilla y toma los agarres.","Estira los brazos hacia adelante, sin despegar los codos.","Vuelve despacio hasta sentir el estiramiento detrás del brazo."]);
b("incline-barbell-tricep-extension","Press francés inclinado con barra","rompecráneos inclinado|tríceps en banco inclinado|incline skull crusher","triceps>","barra","aisla_triceps",
  ["Acuéstate en el banco inclinado con la barra arriba, los brazos rectos y las manos algo juntas.","Dobla solo los codos y baja la barra por detrás de la cabeza.","Estira los brazos sin mover los codos de su sitio."],{mat:"Banco",dif:2});
b("barbell-curl","Curl de bíceps con barra recta","bíceps con barra recta|curl con barra olímpica|straight bar curl","biceps>antebrazo","barra","aisla_biceps",
  ["De pie, toma la barra con las palmas hacia arriba y las manos al ancho de los hombros.","Dobla los codos y sube la barra hasta el pecho, sin mover los codos del costado.","Baja en dos o tres segundos hasta estirar los brazos, sin balancearte."]);
b("cable-preacher-curl","Curl predicador en polea","bíceps en banco scott con polea|predicador con polea|cable preacher curl","biceps>antebrazo","polea","aisla_biceps",
  ["Pon el banco Scott frente a la polea baja y apoya los brazos completos en la almohadilla.","Sube la barra hasta que los antebrazos queden casi verticales.","Baja despacio hasta casi estirar los brazos, sin soltar la tensión."],{mat:"Banco Scott"});
b("lying-cable-curl","Curl de bíceps acostado en polea","bíceps acostado en polea|lying cable curl","biceps>antebrazo","polea","aisla_biceps",
  ["Acuéstate boca arriba con los pies hacia la polea baja y toma la barra con las palmas hacia arriba.","Sube la barra hacia los hombros, con los codos pegados al costado.","Vuelve despacio hasta estirar los brazos. En el piso no hay forma de balancearse."]);
b("machine-preacher-curl","Curl predicador en máquina","bíceps en máquina scott|predicador en máquina|machine preacher curl","biceps>antebrazo","maquina","aisla_biceps",
  ["Ajusta el asiento para que los brazos descansen completos en la almohadilla y toma los agarres.","Sube hasta que los antebrazos queden casi verticales.","Baja despacio hasta casi estirar los brazos."]);
b("machine-bicep-curl","Curl de bíceps en máquina","bíceps en máquina|máquina de bíceps|bicep curl machine","biceps>antebrazo","maquina","aisla_biceps",
  ["Siéntate con la espalda apoyada y toma los agarres a los lados, con los brazos estirados.","Dobla los codos y sube los agarres, sin adelantar los hombros.","Baja despacio hasta estirar los brazos."]);
b("dumbbell-preacher-curl","Curl predicador con mancuernas","bíceps en banco scott con mancuernas|predicador con mancuernas|dumbbell preacher curl","biceps>antebrazo","mancuerna","aisla_biceps",
  ["Apoya los brazos completos en el banco Scott, con una mancuerna en cada mano y las palmas hacia arriba.","Sube las mancuernas hasta que los antebrazos queden casi verticales.","Baja despacio hasta casi estirar los brazos: ahí es donde más trabaja."],{mat:"Banco Scott"});
b("one-arm-dumbbell-preacher-curl","Curl predicador a una mano","predicador unilateral|bíceps en banco scott a una mano|one arm preacher curl","biceps>antebrazo","mancuerna","aisla_biceps",
  ["Apoya un brazo completo en el banco Scott, con la mancuerna en la mano y la palma hacia arriba.","Sube la mancuerna hacia el hombro sin despegar el brazo.","Baja despacio hasta casi estirarlo. Cambia de brazo."],{t:"reps_side",mat:"Banco Scott"});
b("hammer-preacher-curl","Curl martillo en banco Scott","martillo predicador|predicador con agarre neutro|hammer preacher curl","biceps,antebrazo>","mancuerna","aisla_biceps",
  ["Apoya los brazos completos en el banco Scott, con las mancuernas en vertical y las palmas enfrentadas.","Sube las mancuernas sin girar las manos.","Baja despacio hasta casi estirar los brazos."],{mat:"Banco Scott"});
b("seated-dumbbell-curl","Curl de bíceps sentado con mancuernas","bíceps sentado|curl sentado con mancuernas|seated dumbbell curl","biceps>antebrazo","mancuerna","aisla_biceps",
  ["Siéntate en un banco con las mancuernas colgando a los lados y las palmas hacia adelante.","Dobla los codos y sube las mancuernas hasta los hombros, sin mover los codos.","Baja despacio hasta estirar los brazos. Sentado cuesta más hacer trampa con el cuerpo."],{mat:"Banco"});
b("one-arm-cable-curl","Curl de bíceps a una mano en polea","bíceps unilateral en polea|curl en polea a una mano|one arm cable curl","biceps>antebrazo","polea","aisla_biceps",
  ["De pie junto a la polea baja, toma el agarre con una mano y la palma hacia arriba.","Sube la mano hasta el hombro con el codo quieto al costado.","Baja despacio hasta estirar el brazo. Cambia de lado."],{t:"reps_side"});
b("zottman-curl","Curl Zottman","zottman|curl con giro de muñeca","biceps,antebrazo>","mancuerna","aisla_biceps",
  ["De pie, sube las mancuernas con las palmas hacia arriba, como en un curl normal.","Arriba, gira las manos hasta que las palmas miren hacia abajo.","Baja despacio con las palmas hacia abajo y gíralas de nuevo al llegar."],{dif:2});
b("overhead-cable-curl","Curl de bíceps en poleas altas","curl en cruz|doble bíceps en polea|bíceps en polea alta|overhead cable curl","biceps>","polea","aisla_biceps",
  ["De pie entre dos poleas altas, toma un agarre en cada mano con los brazos abiertos y las palmas hacia arriba.","Dobla los codos y lleva las manos hacia la cabeza, sin bajar los codos.","Abre despacio hasta casi estirar los brazos."],{dif:2});
b("prone-incline-dumbbell-curl","Curl araña con mancuernas","bíceps boca abajo en banco inclinado|spider curl con mancuernas","biceps>antebrazo","mancuerna","aisla_biceps",
  ["Acuéstate boca abajo en el banco inclinado y deja colgar los brazos con las mancuernas.","Dobla los codos y sube las mancuernas sin mover los brazos hacia atrás.","Baja despacio hasta estirarlos."],{mat:"Banco",dif:2});
b("stability-ball-crunch","Abdominales sobre la pelota","crunch en pelota|abdominales con pelota de estabilidad|ball crunch","core>","","core",
  ["Apoya la espalda baja en la pelota, con los pies firmes en el piso y las manos en la cabeza.","Sube el pecho hacia las rodillas contrayendo el abdomen, sin tirar del cuello.","Baja despacio hasta sentir el estiramiento en el abdomen."],{reps:15,mat:"Pelota de estabilidad",dif:2});
b("legs-on-ball-crunch","Abdominales con las piernas en la pelota","crunch con piernas en pelota|abdominales con los pies en la pelota","core>","","core",
  ["Boca arriba, apoya las piernas sobre la pelota, con las rodillas dobladas y las manos en la cabeza.","Despega los hombros del piso contrayendo el abdomen, sin tirar del cuello.","Baja despacio sin apoyar del todo la cabeza."],{reps:15,mat:"Pelota de estabilidad"});
b("stability-ball-side-bend","Flexión lateral sobre la pelota","oblicuos en pelota|inclinación lateral en pelota","core>lumbar","","core",
  ["De lado, apoya la cadera y el costado sobre la pelota, con los pies firmes y separados y las manos detrás de la cabeza.","Sube el tronco hacia el lado, acercando las costillas a la cadera.","Baja despacio siguiendo la pelota. Cambia de lado."],{t:"reps_side",mat:"Pelota de estabilidad",dif:2});
b("cross-body-crunch","Abdominal cruzado","codo a la rodilla contraria|crunch cruzado|oblicuos cruzados|cross body crunch","core>","","core",
  ["Boca arriba, con las rodillas dobladas y las manos en la cabeza.","Sube girando el tronco y acerca un codo a la rodilla contraria, que sube a su encuentro.","Baja despacio. Alterna los lados sin tirar del cuello."],{reps:16});
b("ankle-circles","Círculos de tobillo","girar los tobillos|rotación de tobillo|ankle circles","gemelo>","","movilidad",
  ["Sujétate de algo firme y levanta un pie del piso.","Dibuja círculos lentos y amplios con la punta del pie.","A la mitad, cambia el sentido. Repite con el otro pie."],{t:"reps_side",sets:1,rest:10});
b("knee-circles","Círculos de rodillas","girar las rodillas|rotación de rodillas|knee circles","cuadriceps>gemelo","","movilidad",
  ["De pie, con los pies juntos, las rodillas algo dobladas y las manos en la cintura.","Haz círculos pequeños y lentos con las dos rodillas a la vez.","A la mitad, cambia el sentido. No fuerces el giro."],{sets:1,rest:10});
B.dosis=DOSIS;return B;
})();

/* ---- buscar ---------------------------------------------------------------
   Todo se compara sin tildes ni mayusculas, sin las palabras que no dicen nada y
   sin plural. BIB_IGUAL junta las palabras que nombran lo mismo; las que lleva
   delante son frases, que se cambian antes de partir en palabras. hay: si el texto trae
   alguna; casi ninguno la trae, y mirarlas una a una en cada nombre era la mitad de lo que
   tardaba la primera letra (HU-118) */
const BIB_IGUAL=(function(){
  const fr=[["maquina de remo|rowing","remoergometro"],["barra guiada","smith"],["(en |de )?puntillas","talon"],["banda (caminadora|sin fin|trotadora)","caminadora"],["escaladore?s?|mountain climbers?","trepador"],["(barra|bar) t|t bar","t"],["overhead squat|sentadilla overhead","sentadilla barra encima"],["sentadillas? con una mancuerna","sentadilla copa"],["(de abajo )?hacia arriba|low to high","asciende"],["(de arriba )?hacia abajo|high to low","desciende"],["rdl","romanian deadlift"],["reverse wrist curl","extension muneca"],["peso muerto|deadlift","pesomuerto"],["step ?ups?","stepup"],["hip thrust|(empuje|elevacion) de cadera","hipthrust"],
      ["push ?ups?","flexion"],["pull ?ups?","dominada"],["chin ?ups?","dominada supina"],["maquina de escribir","typewriter"],["sit ?ups?","abdominal"],["sin (equipo|aparatos?|maquinas?|nada)|peso corporal","sinequipo"],["pesas? rusas?|kettlebells?","pesarusa"],
      ["press militar|military press|press de hombros?","press hombro"],["(a )?un(a)? (sola )?(mano|brazo)|unilateral|single arm|one arm","unamano"],["(a )?una (sola )?pierna|single leg","unapierna"]]
    .map(x=>[new RegExp("\\b(?:"+x[0]+")\\b","g"),x[1]]),
    pal={};
  ["mancuerna pesa dumbbell","barra barbell","maquina machine aparato","polea cable","banda liga caucho elastico band banded","flexion lagartija pushup","dominada pullup chinup","zancada estocada desplante lunge",
   "sentadilla squat cuclilla agacharse agachar","jalon pulldown jalar halar","remo row","isquio femoral isquiotibial hamstring","gemelo pantorrilla calf","gluteo cola nalga glute","abdominal abdomen abs crunch core","biceps bicep","triceps tricep",
   "pecho pectoral chest","espalda dorsal lat back","hombro deltoide shoulder delt","trapecio trap","cuadriceps quad cuadricep","caminadora trotadora treadmill cinta","elevacion raise vuelo elevar levantar subir","movilidad mover","respiracion respirar","marcha marchar","apertura fly flye flies","aductor adductor","plano flat","pie standing","lenador woodchop woodchopper","estiramiento stretch estirar",
   "lastre lastrado weighted peso","disco plate","asistido assisted ayuda","inclinado incline","declinado decline","sentado seated","acostado lying tumbado","inverso reverse invertido","copa overhead","patada kickback kick","plancha plank","prensa legpress","puente bridge","lateral side lado","frontal front","lazo cuerda rope soga"]
    .forEach(l=>{const w=l.split(" ");w.forEach(x=>{pal[bibRaiz(x)]=bibRaiz(w[0]);});});
  return {fr:fr,pal:pal,hay:new RegExp(fr.map(f=>f[0].source).join("|"))};})();
function bibLlano(t){return String(t==null?"":t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
/* sin plural ni genero: inclinadas, inclinado */
function bibRaiz(w){if(w.length>3)w=w.replace(/([nrldz])es$|s$/,"$1");return w.length>4?w.replace(/[ao]$/,""):w;}
const BIB_NADA=/^(de|del|con|en|el|la|los|las|un|una|al|a|y|o|para|por|the|of|to|on|with|hacia|hacer|mi|se|lo|ejercicio|ejercicios)$/;
/* las palabras de un texto; crudo: como se escribieron, sin juntar las que son lo mismo */
function bibPal(t,crudo){let x=bibLlano(t).replace(/\bleg[ -]press\b/g,"legpress");if(!crudo&&BIB_IGUAL.hay.test(x))BIB_IGUAL.fr.forEach(f=>{x=x.replace(f[0]," "+f[1]+" ");});
  return x.split(/[^a-z0-9]+/).filter(w=>w&&!BIB_NADA.test(w)).map(w=>{const r=bibRaiz(w);return crudo?r:BIB_IGUAL.pal[r]||r;});}
/* su slug nombra otro ejercicio que el del dibujo: buscar por el engañaria */
const BIB_MIENTE="assisted-dip reverse-pec-deck lying-hamstring-walkout towel-hamstring-curl stability-ball-hamstring-curl banded-frog-pump seal-jack torso-twist-stretch swimming hiking seated-knee-tuck".split(" ");
/* lo que se compara de cada uno: sus nombres y, de mas a menos peso, sus campos.
   z: {p,s,eq,mat,pat}; q: de quien es, {b} o {id} */
function bibFicha(n,al,en,z,q){
  const mus={cuadriceps:"pierna muslo",isquios:"pierna muslo",gluteo:"pierna cadera",aductores:"pierna ingle",gemelo:"pierna",biceps:"brazo",triceps:"brazo",antebrazo:"brazo",core:"oblicuo cintura",lumbar:"espalda baja",
      delt_anterior:"hombro",delt_lateral:"hombro",delt_posterior:"hombro",trapecio_cuello:"cuello"},
    pat={cardio:"cardio aerobico",movilidad:"movilidad calentamiento",estiramiento:"estiramiento",postura:"postura",equilibrio:"equilibrio"},
    /* cada nombre se parte una vez: c, como se escribio; a, con las palabras juntadas, que sin frases son las mismas */
    parte=t=>{const c=bibPal(t,true);return {a:BIB_IGUAL.hay.test(bibLlano(t))?bibPal(t):c.map(r=>BIB_IGUAL.pal[r]||r),c:c};},nom=[n].concat(al,en||[]).map(parte),u=l=>[...new Set(l)],dos=x=>u(x.a.concat(x.c)),
    zon=l=>l.map(m=>(ZNAME[m]||m)+" "+(mus[m]||"")).join(" "),apa=(EQ[z.eq]?EQ[z.eq][1]:z.mat?"":"sin equipo")+" "+(z.mat||"");
  return Object.assign({n:n,nom:nom.map(x=>x.a),llano:nom.map(x=>x.c.join(" ")),
    campos:[[dos(nom[0]),4],[u([].concat(...nom.slice(1,1+al.length).map(dos))),3],[en?dos(nom[1+al.length]):[],2.5],[bibPal(zon(z.p)+" "+(z.zona||"")),2.5],[dos(parte(apa)),2],[bibPal(pat[z.pat]||""),2],[bibPal(zon(z.s)),.8]]},q);}
/* los de la biblioteca, una vez */
let bibLas=null;
function bibFichas(){return bibLas||(bibLas=BIB.map((b,i)=>bibFicha(b.n,b.al,BIB_MIENTE.indexOf(b.s)<0?b.s.replace(/-/g," "):"",{p:b.p,s:b.s2,eq:b.eq,mat:b.mat,pat:b.pat},{b:b,i:i})));}
/* a una letra de distancia: cambiada, de mas, de menos o dos cruzadas */
function bibCasi(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;
  const x=a.slice(i),y=b.slice(i);return x.slice(1)===y.slice(1)||x.slice(1)===y||x===y.slice(1)||(x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2));}
const BIB_MUS=new Set("pecho espalda hombro bicep tricep antebrazo cuadricep isquio gluteo gemelo aductor abdominal lumbar trapecio cuello pierna brazo".split(" ").map(bibRaiz));
/* las fichas de F que casan con TODAS las palabras, de mejor a peor. Los musculos que
   solo ayudan cuentan si no hay otra cosa, y al final se prueba con una letra mal
   escrita. parte: y si no hay ninguna, las que mas se parecen, con l.casi=true */
function bibHalla(F,texto,parte){
  const lim=bibPal(texto),crudo=bibPal(texto,true),q=lim.length?lim:bibLlano(texto).split(/[^a-z0-9]+/).filter(Boolean),todo=crudo.join(" "),tal=bibLlano(texto).trim(),junto=q.join(" "),solo=q.length===1&&BIB_MUS.has(q[0]),
    /* en lo que solo se parece manda la primera palabra, que es el gesto; el aparato o
       «sentado» no dicen que ejercicio es */
    peso=(w,i)=>BIB_APARATO[w]?.4:BIB_CAMBIA.test(w)?.6:i?1:2,suma=q.reduce((n,w,i)=>n+peso(w,i),0),
    /* una palabra que existe no esta mal escrita: «prensa» no es «press» */
    rara=w=>w.length>4&&!F.some(x=>x.campos.some(c=>c[0].some(y=>y.indexOf(w)===0))),
    halla=(casi,ayudan,parte)=>{const mal=q.map(w=>casi&&rara(w));return F.map(x=>{let v=0,hay=0;
        for(let i=0;i<q.length;i++){const w=q[i];let m=0;
          x.campos.forEach(([l,k],n)=>{if(n===6&&!ayudan)return;
            /* «pecho» busca los de pecho antes que el jalon al pecho */
            if(solo)k=n===3?6:k/2;
            /* y entre sus musculos, el primero es el suyo */
            l.forEach((y,j)=>{const c=(y===w?1:y.indexOf(w)===0?.7:mal[i]&&bibCasi(w,y)?.5:0)*k-(n===3?j*.1:0);if(c>m)m=c;});});
          if(!m&&!parte)return null;if(m)hay=Math.max(hay,peso(w,i));v+=parte?(m&&m+4)*peso(w,i)/suma:m/q.length;}
        if(parte&&hay<1)return null;
        if(q.length){let g=0;x.llano.forEach((n,i)=>{const s=x.nom[i].join(" "),e=n===todo?3:s===junto?2:(!solo||!i)&&(n.indexOf(todo)===0||s.indexOf(junto)===0)?1:0;g=Math.max(g,e*(i?.6:1));});if(bibLlano(x.n)===tal)g++;if(solo)g+=(x.nom[0].indexOf(junto)>=0?.5:0)+(x.campos[5][0].length?0:.3);   /* de fuerza antes que de estirar */
          /* entre dos que casan igual, el de nombre mas corto es el mas corriente */
          v+=g-x.nom[0].length*.05;}
        if(x.id)v+=.3;   /* y a igual parecido, el que ya esta en la app */
        return {x:x,v:v};}).filter(Boolean);};
  let l=halla();if(!l.length)l=halla(false,true);if(!l.length)l=halla(true,true);
  const casi=!l.length&&!!parte;if(casi){l=halla(true,false,true);const m=Math.max(0,...l.map(y=>y.v));l=l.filter(y=>y.v>=m*.6);}
  l=l.sort((a,b)=>b.v-a.v||a.x.i-b.x.i).map(y=>y.x);l.casi=casi;return l;}
/* buscaBib(texto,{eq,p,pat}): los de la biblioteca que casan; sin texto, todos los que
   pasan el filtro. eq, p (musculo principal) y pat aceptan uno o varios; eq:"" es sin
   equipo de ninguna clase. De los que la app ya trae (yaEs) sale uno solo aunque
   tengan dos dibujos */
function buscaBib(texto,f){f=f||{};
  const visto={},sirve=b=>(f.eq==null||[].concat(f.eq).some(e=>e===""?!b.eq&&!b.mat:b.eq===e))&&(!f.p||b.p.some(m=>[].concat(f.p).indexOf(m)>=0))&&(!f.pat||[].concat(f.pat).indexOf(b.pat)>=0);
  return bibHalla(bibFichas().filter(x=>sirve(x.b)),texto).map(x=>x.b).filter(b=>!b.yaEs||!visto[b.yaEs]&&(visto[b.yaEs]=true));}

/* ---- buscar en todo (HU-99) ----
   Los de la app se encontraban solo escribiendo su nombre tal cual. Como los llama la
   gente a los que no tienen dibujo aqui, o a los que sus otros nombres no alcanzan */
const BIB_APP={sentadilla_silla:"sentarse y pararse|sentarse y pararse de la silla|sentadilla con silla|sentadilla en silla",equilibrio_unipodal:"pararse en un pie|sostenerse en un pie",
  marcha_sitio:"marchar en el puesto|caminar en el puesto",flexiones_pared:"empujar la pared",elevacion_talones_pie:"pararse en puntas",banda_pull_apart:"abrir los brazos con banda",
  chin_tuck:"meter la barbilla",mandibula_platisma:"papada",movilidad_cervical:"mover el cuello",circulos_brazos:"mover los hombros"};
/* la ficha de uno de la app o tuyo: con los otros nombres del suyo en la biblioteca */
const bibEj={};
function bibFichaEj(id,i){const e=EX[id],z=ZONAS[id]||{},c=[e.name,e.fig,z.p,z.s,z.eq].join("|"),v=bibEj[id];if(v&&v.c===c){v.x.i=i;return v.x;}
  const suyos=BIB.filter(b=>b.yaEs===id||e.custom&&b.s===e.fig&&[b.n].concat(b.antes||[]).some(n=>mismoNombre(n,e.name))),
    al=[otroNombre(id)].concat(...suyos.map(b=>[b.n].concat(b.al)),(BIB_APP[id]||"").split("|")).filter((n,j,l)=>n&&n!==e.name&&l.indexOf(n)===j),
    x=bibFicha(e.name,al,suyos.map(b=>b.s.replace(/-/g," ")).join(" "),{p:z.p||[],s:z.s||[],eq:z.eq,pat:patronDe(id),zona:zonaTexto(id)},{id:id,i:i});
  bibEj[id]={c:c,x:x};return x;}
/* buscaTodo(texto): [{id} o {b}], lo de la app, lo tuyo y lo de la biblioteca, de mejor a
   peor. Con .casi, ninguno lo tiene todo: son los que mas se parecen. nom: si lo escrito
   esta en uno de sus nombres, y no solo en su musculo o su aparato */
const bibTodas=()=>Object.keys(EX).filter(esEj).sort((a,b)=>!!EX[b].custom-!!EX[a].custom).map(bibFichaEj).concat(bibFichas().filter(x=>!x.b.yaEs));
function buscaTodo(texto){
  const q=bibPal(texto),l=bibHalla(bibTodas(),texto,true),r=l.map(x=>({id:x.id,b:x.b,nom:x.nom.some(n=>q.every(w=>n.some(y=>y.indexOf(w)===0)))}));
  r.casi=l.casi;return r;}
/* mismoEj(nombre): el id del que ya tienes y es claramente ese aunque se escriba distinto, o
   "": el unico que se llama asi con las palabras en otro orden, o el de su dibujo (figuraPara).
   Y tiene que ser lo primero que da el buscador: «remo» solo no dice cual de todos */
function mismoEj(n){const junta=l=>[...new Set(l)].sort().join(" "),q=junta(bibPal(n)),l=q?bibTodas().filter(x=>x.nom.some(m=>junta(m)===q)):[],
    sl=q&&l.length!==1&&figuraPara({nombre:n}),b=sl&&BIB.find(y=>y.s===sl),
    id=l.length===1?l[0].id:b&&(b.yaEs||Object.keys(EX).find(i=>esEj(i)&&EX[i].custom&&EX[i].fig===sl));
  return id&&(buscaTodo(n)[0]||{}).id===id?id:"";}

/* figuraPara({nombre,p,eq,pat}): el slug del dibujo que de verdad es ese ejercicio, o
   null. Prefiere callar: una animacion equivocada enseña mal. Exige que casi todo lo
   que dice el nombre este en el candidato y al reves; las palabras que cambian el
   gesto (BIB_CAMBIA) pesan el doble, y otro aparato, otro musculo u otro patron
   lo descartan. */
const BIB_CAMBIA=new RegExp("^("+"inclinado declinado inverso lateral frontal sentado acostado pie cerrado abierto unamano unapierna bulgara sumo rumano asciende desciende alterno cruzado estatico asistido negativo rodilla talon supino prono neutro posterior anterior isometrico sostenido externo interno predicador preacher scott rotacion movilidad estiramiento salto arrastrado caminando giro pistol".split(" ").map(bibRaiz).join("|")+")$");
const BIB_APARATO={};"mancuerna barra maquina polea banda smith multipower:smith pesarusa disco lastre:disco silla pared:wall trx suspension:trx".split(" ").forEach(x=>{const l=x.split(":");BIB_APARATO[bibRaiz(l[0])]=l[1]||l[0];});
/* patrones que se confunden al apuntarlos: no descartan */
const BIB_FAMILIA=[["rodilla","zancada","aisla_cuadriceps"],["cadera","aisla_gluteo","aisla_isquios","lumbar"],["empuje_h","aisla_pecho","aisla_triceps"],["empuje_v","aisla_hombro","aisla_triceps"],["traccion_h","traccion_v","aisla_espalda","postura"],
  ["aisla_hombro","postura","aisla_espalda"],["core","lumbar"],["movilidad","estiramiento","postura","equilibrio"],["aductores","aisla_gluteo","zancada"],["antebrazo","aisla_biceps"]];
function figuraPara(d){d=d||{};
  const q=[...new Set(bibPal(d.nombre))];
  /* «Pecho» o «Glúteo en máquina» no nombran ningun ejercicio; «Aductores» si */
  /* doblar la rodilla puede ser un curl o una sentadilla; las «flexiones de rodillas» si son una */
  if(/^flexion de (la |las )?(rodilla|pierna)s?\b/.test(bibLlano(d.nombre).trim()))return null;
  /* girar el tronco sentado y sin peso no es el giro ruso: echado atras y con balon, a la espalda le pide otra cosa */
  if(/^(giros?|rotacion(es)?) de(l)? (tronco|torso|cintura)\b/.test(bibLlano(d.nombre).trim())&&!/\brus[oa]|balon|disco/.test(bibLlano(d.nombre)))return null;
  /* con la barra arriba no es la copa, aunque «overhead» sea copa en los triceps */
  if(/sentadillas?.*\b(banco|cajon)\b/.test(bibLlano(d.nombre))&&!/barra|smith|bulgara|pierna|mancuerna/.test(bibLlano(d.nombre)))return null;
  if(/(sentadilla|squat).*(overhead|sobre la cabeza|arranque)|(overhead|arranque).*squat/.test(bibLlano(d.nombre)))return "overhead-squat";
  if(q.every(w=>BIB_MUS.has(w)||BIB_APARATO[w])&&!q.some(w=>/^(abdominal|aductor)$/.test(w)))return null;
  const ap=q.map(w=>BIB_APARATO[w]).filter(Boolean),dice=ap.find(w=>/^(mancuerna|barra|maquina|polea|banda)$/.test(w)),e=d.eq||dice||"",p=[].concat(d.p||[]),
    /* sin decir el musculo, el del nombre: las elevaciones laterales acostado son de hombro, no de
       pierna. Llamandose igual, no hace falta */
    dm=p.length?[]:bibDice(bibCon(d.nombre)),suyo=dm.length===1&&dm[0][0],deMus=(b,m)=>b.p.indexOf(m)>=0||b.s2.indexOf(m)>=0,
    peso=w=>BIB_APARATO[w]?.4:BIB_CAMBIA.test(w)?2:1,suma=l=>l.reduce((n,w)=>n+peso(w),0),tiene=(l,w)=>l.some(y=>BIB_APARATO[y]===w),
    /* sus palabras, una vez: se le pregunta varias veces por nombre. Y su nombre, tambien sin lo del parentesis */
    fig=x=>x.fig||(x.fig={todas:new Set([].concat(...x.campos.slice(0,5).map(c=>c[0]))),cada:x.nom.concat(x.b.n.indexOf("(")>0?[bibPal(x.b.n.replace(/\(.*?\)/g,""))]:[]).map(n=>[...new Set(n)])}),
    mismas=l=>l.length===q.length&&l.every(w=>q.indexOf(w)>=0),
    casaEq=x=>{const b=x.b;
      /* la barra de colgarse no es la de las pesas: llamandose igual, es ese */
      if(!d.eq&&fig(x).cada.some(mismas))return true;
      if(["smith","pesarusa","disco","trx"].some(w=>ap.indexOf(w)>=0?!x.nom.some(l=>tiene(l,w)):tiene(x.nom[0],w)))return false;
      /* la Smith es de maquina y de barra a la vez: con nombrarla ya se sabe cual es */
      if(!e||e===b.eq||ap.indexOf("smith")>=0)return true;const kg=/^(mancuerna|barra|maquina|polea|banda)$/,bm=/^(barra|maquina)$/;
      /* el remo en T se apunta de barra o de maquina, y es el mismo: se llama igual */
      if(!dice&&bm.test(e)&&bm.test(b.eq)&&x.nom[0].length===q.length&&q.every(w=>x.nom[0].indexOf(w)>=0))return true;
      return /^(maquina|polea)$/.test(e)&&/^(maquina|polea)$/.test(b.eq)&&(!dice||dice===b.eq)||!kg.test(e)&&!kg.test(b.eq);},
    casaPat=b=>!d.pat||d.pat===b.pat||BIB_FAMILIA.some(l=>l.indexOf(d.pat)>=0&&l.indexOf(b.pat)>=0);
  let mejor=null,nota=0;
  /* «hip thrust» es con la espalda en el banco; el puente, en el piso, tambien se llama elevacion de cadera */
  const raro=["band","pole"].concat(d.pose&&d.pose.length?"maquin":[]).filter(w=>q.indexOf(w)<0&&(!d.eq||d.eq!==BIB_APARATO[w])),banco=/hip ?thrust/.test(bibLlano(d.nombre)),
    /* el «sit up» sube el tronco entero: solo lo enseñan el del banco declinado y el del disco */
    entero=/\bsit ?ups?\b/.test(bibLlano(d.nombre));
  if(entero&&!/declin|peso|disco|weight|plate/.test(bibLlano(d.nombre)))return null;
  bibFichas().forEach(x=>{const b=x.b;if(banco&&x.nom[0].indexOf("hipthrust")<0||entero&&!/^(decline-sit-up|weighted-crunch)$/.test(b.s)||d.pose&&!d.pose.every(k=>BIB_POSE[k].has(b.s)))return;
    if(FIGS_VACIAS.indexOf(b.s)>=0||!casaEq(x)||!casaPat(b)||(p.length&&!p.some(m=>deMus(b,m))))return;
    const {todas,cada}=fig(x),cub=suma(q.filter(w=>todas.has(w)))/suma(q),ajeno=suyo&&!deMus(b,suyo);if(cub<.85)return;
    /* con banda o en polea el montaje es otro: si nadie lo dijo, no es ese. Ni la
       maquina, si se llego a ella por la postura */
    cada.forEach((l,i)=>{if(raro.some(w=>l.indexOf(w)>=0)||ajeno&&!mismas(l))return;const hay=suma(l.filter(w=>q.indexOf(w)>=0)),pre=hay/suma(l),
      v=.5*cub+.4*pre+.1*hay/suma(q)-(i?.02:0)+(d.eq===b.eq?.03:0);if(pre>=.7&&v>nota+1e-9){nota=v;mejor=b.s;}});});
  return mejor;}
/* ---- HU-124: la misma figura, o la del mismo gesto ----
   figuraSuya({nombre,p,eq,pat}): {s: su figura, igual: true si es esa variante}, o null. Casi
   ninguna variante de gimnasio tiene dibujo propio («Remo en máquina Hammer», «Prensa pies
   altos»), pero si el del mismo gesto. Del nombre se quita lo que no cambia ni el gesto ni la
   postura, de menos a mas, y se vuelve a preguntar a figuraPara, que sigue igual de estricta: lo
   que nadie previo la hace callar, y entonces manda el mapa. Quien pregunta por la identidad de
   un ejercicio (mismoEj, crClave) usa figuraPara: una prestada no lo es.
   Cada renglon: que se quita, que queda en su sitio, cuando vale, cuando no y, en las posturas,
   cual tiene que enseñar la figura: si la enseña, o con "=", no se ha perdido nada y es la suya */
const BIB_MATIZ=(function(){
  const AG="(muy |mas |bien )?(anch|abiert|cerrad|estrech|neutr|supin|pron|invers|invertid|medi|mixt|alt|baj|martillo|wide|close|narrow)[a-z]*",
    P="(y |muy |mas |bien )*(alt|baj|junt|separad|abiert|cerrad|adelant|atras|arriba|abajo|high|low|wide|narrow|close|forward)[a-z]*",PIE=P+"( "+P+")*";
  return [
  ["((con|y|una|la) )*(pausas?|pausad[oa]s?|paused?)( (arriba|abajo|al final|en el pecho|isometrica))?( de [0-9]+ s[a-z]*)?"],
  ["(muy )?(lent[oa]s?|lentamente|despacio|controlad[oa]s?|slow|tempo)"],["excentric[oa]s?","",0,"dominada|pull ?up|chin ?up"],["excentric[oa]s?","negativas","dominada"],
  ["(serie(s)? de )?(21s?|veintiunos?)","","curl"],["altern[a-z]*|intercalad[oa]s?"],["plan[oa]s?|flat","","press|apertura|\\bfly","polea|cable|hombro|shoulder|militar|pierna|\\bleg","="],["frontal","al pecho","jalon|pull ?down",0,"="],["cuello","menton","remo",0,"="],["(hacia |para )?(atras|adelante)","","circulo"],["por (detras|delante)( del cuerpo)?","","lateral"],["yates","","remo.*barra"],
  /* quien hizo la maquina no dice que se hace en ella. El «curl hammer» es el martillo */
  ["((en|de|la) )*(hammer( strength)?|technogym|life fitness|matrix|cybex|precor|panatta|convergente)( machine)?"," maquina ",0,"\\bcurl"],
  /* el agarre se dice de la barra de la polea, no de la copa, que se coge con las dos manos */
  ["(con |de )?agarre (supin|pron|invers|invertid|neutr)[a-z]*","en polea","extension.*tricep","polea|copa|cabeza|nuca|frances|mancuerna|barra|maquina|acostad"],
  ["(con |de )?(agarre|manos|grip) "+AG,"",0,"\\bcurl.*(pron|inver)|flexion|lagartija|push|plancha"],["(wide|close|narrow|neutral|reverse|underhand|overhand) grip","",0,"\\bcurl"],["underhand|overhand","","\\brow|pull ?down"],
  ["(con )?(la )?(barra (v|z|w|recta|corta|larga)|v bar|triangulo|cuerda|lazo|soga|rope|maneral|manerales|estribos?|agarradera)","","polea|jalon|pull ?down|push ?down|cable|face ?pull|remo|gironda"],
  ["(con )?(la )?(cuerda|soga|rope|barra v|v bar)","en polea","tricep|pull ?over","polea|cable"],
  ["barra (z|w|recta|ez|libre|olimpica)|ez bar","barra",0,"polea|cable"],
  ["(con )?(los |las )?(pies|piernas|feet|foot|stance) "+PIE,"","prensa|leg ?press|smith|hack|sentadilla|squat","una pierna"],["sumo","","prensa|leg ?press"],["(a )?45( grados?| degrees?)?","","prensa|leg ?press"],
  ["(con )?(los )?pies (elevados|en alto)","","puente|fondos? en banco|bench dip"],["(en |con )?deficit","","peso muerto|deadlift"],
  /* a una mano se dobla el tronco igual; en el piso o colgado, no: es otro ejercicio */
  ["(a |con )?una? (sola )?(mano|brazo)|unilateral(es)?|(single|one) arm","",0,"flexion|lagartija|push ?up|dominada|pull ?up|chin ?up|planch|plank|fondo|dip|pino|colgad|remo.*barra|hip ?thrust|empuje de cadera"],
  /* en el empuje de cadera la pierna en el aire es el ejercicio, y el dibujo tiene las dos en el piso: calla (HU-130) */
  ["single(?= leg ?press)"],["(a |con |por )?una (sola )?pierna|unilateral(es)?|(single|one) leg","","prensa|press|cuadricep|extension de rodilla|curl|femoral|gemelo|pantorr|talon|abduc|aduc|smith|subida|step","puente|hip ?thrust|empuje de cadera|sentadilla|squat|equilibrio"],
  /* el jalon de rodillas lleva el tronco y los brazos como el sentado, y lo que se enseña es el tiron */
  ["arrodillad[oa]s?|de rodillas|kneeling","","jalon|pull ?down","cara|face"],
  /* con la barra anclada, igual: el tronco y el brazo van como de pie, y las piernas no hacen nada (HU-130) */
  ["(half |tall |medio |media )?(arrodillad[oa]s?|de rodillas|kneeling)","","press.*(landmine|anclada|en punta)|(landmine|anclada).*press"],
  ["((en|la) )*(maquina )?(smith|multipower|barra guiada)( machine)?"," barra ",0,"hombro|militar|shoulder|overhead|gemelo|pantorr|talon"],["((en|la) )*(maquina )?(smith|multipower)( machine)?"," de pie en maquina ","gemelo|pantorr|talon","sentad"],
  ["(en|sobre) (el |la |un |una )?(escalon|escalera|grada|anden|borde|step)","de pie","gemelo|pantorr|talon","sentad"],
  /* como se le dice en el gimnasio a lo que la ficha llama de otra forma */
  ["(en )?(la )?polea( alta)?","","jalon|pull ?down","cara|face|tricep|brazo|rect|estirad|pull ?over","="],["polea alta","polea","tricep|crunch|abdominal","copa|cabeza|nuca|overhead|patada","="],["^triceps (en |de )?(la )?polea( alta)?$","jalon de triceps en polea"],["prensa de hombros?( en maquina)?","press de hombro en maquina",0,"smith|mancuerna|barra","="],
  /* el mismo gesto con otro peso en la mano */
  ["pesas? rusas?|kettlebells?","mancuernas",0,"swing|balanceo"],["discos?","mancuernas","lateral"],["barra","mancuernas","frontal|zancada|estocada|desplante|lunge|step ?up|subida","sentadilla"],
  ["mancuernas?|pesas? rusas?|polea( baja)?","barra","menton|\\bcuello"],["mancuernas?|dumbbells?","barra","predicador|scott|arana|preacher|spider"],
  ["(con )?(una )?(barra|barbell|mancuernas?|dumbbells?|pesas? rusas?|discos?)","","bulgar|estatic|dividid|split"],
  ["(con |mas )?(peso|lastre|chaleco|discos?|mancuernas?|pesas? rusas?|tobilleras?)","","planch|plank|dead ?bug|bicho muerto|hiper ?extension|fondos? en banco|bench dip|elevacion(es)? de (piernas|rodillas)|una pierna","arrastr|rumano|peso muerto|sentadilla|zancada"],
  ["sin (peso|nada|disco|balon)","","\\bgiro"],
  ["(con |en )?(bandas?|ligas?)( elasticas?)?","mancuernas","elevacion(es)? (lateral|frontal)"],["(con |en )?(bandas?|ligas?)( elasticas?)?","de pie con mancuernas","\\bcurl","femoral|pierna|invers|martillo|nordico"],
  ["(asistid[oa]s? )?(con )?(bandas?|ligas?)( elasticas?)?","","dominada|pull ?up|nordico"],["(y|con|mas) (bandas?|ligas?)","","barra|mancuerna"],["(en|sobre) las rodillas|en los tobillos|en la puerta","","banda|liga"],
  ["trasera|back|libre|profund[oa]|complet[oa]"," barra ","sentadilla|squat"],["(barra (baja|alta)|high bar|low bar)( (high|low) bar)?"," barra ","sentadilla|squat"],
  ["sentad[oa]s?|seated","",0,0,"sentado"],["de pie|parad[oa]s?|standing","",0,0,"pie"],["acostad[oa]s?|tumbad[oa]s?|lying","",0,0,"acostado"]]
    .map(m=>({q:new RegExp("(^| )("+m[0]+")(?= |$)"),por:" "+(m[1]||"")+" ",si:m[2]&&new RegExp(m[2]),no:m[3]&&new RegExp(m[3]),pose:m[4]}));})();
/* la postura de las figuras cuyo nombre no la dice. Solo hacen falta las que la gente nombra con ella */
const BIB_POSE={
  pie:"arnold-press overhead-press push-press lateral-raise cable-lateral-raise front-raise cable-front-raise plate-front-raise upright-row shrug dumbbell-shrug face-pull cable-fly cable-rear-delt-fly bicep-curl hammer-curl ez-bar-curl drag-curl cable-curl rope-hammer-curl reverse-curl tricep-pushdown rope-tricep-pushdown overhead-tricep-extension single-arm-dumbbell-tricep-extension straight-arm-pulldown cable-kickback banded-kickback cable-standing-hip-abduction banded-standing-hip-abduction calf-raise standing-calf-raise single-leg-calf-raise pallof-press banded-pallof-press cable-woodchop banded-woodchop banded-row single-arm-cable-row good-morning",
  sentado:"seated-dumbbell-press machine-shoulder-press machine-chest-press machine-row seated-row lat-pulldown close-grip-lat-pulldown wide-grip-lat-pulldown banded-lat-pulldown pec-deck machine-lateral-raise incline-dumbbell-curl concentration-curl dumbbell-overhead-tricep-extension leg-extension seated-leg-curl hip-abduction-machine hip-adduction-machine seated-calf-raise cable-crunch cycling russian-twist weighted-russian-twist",
  acostado:"bench-press dumbbell-bench-press smith-machine-bench-press close-grip-bench-press dumbbell-fly skull-crusher dumbbell-skull-crusher single-dumbbell-skullcrusher leg-curl lying-leg-curl glute-bridge lying-leg-raise reverse-crunch"};
Object.keys(BIB_POSE).forEach(k=>{BIB_POSE[k]=new Set(BIB_POSE[k].split(" "));});
function figuraSuya(d){d=d||{};const s=figuraPara(d);if(s)return {s:s,igual:true};
  let t=bibCon(d.nombre);if(!t)return null;
  /* la banda se dijo en el aparato y no en el nombre: es lo que dice como se hace */
  if(d.eq==="banda"&&!/banda|liga/.test(t))t+=" con banda";
  const L=BIB_MATIZ.filter(m=>m.q.test(t)&&(!m.si||m.si.test(t))&&(!m.no||!m.no.test(t))).slice(0,6);
  for(let n=1;n<=L.length;n++)for(let c=1;c<1<<L.length;c++){const M=L.filter((m,i)=>c>>i&1);if(M.length!==n)continue;
    let x=t;M.forEach(m=>{x=x.replace(m.q," "+m.por);});
    /* si lo que se quito era el aparato, manda el que queda en el nombre */
    const r=figuraPara({nombre:x.trim(),p:d.p,pat:d.pat,pose:M.map(m=>m.pose).filter(k=>BIB_POSE[k]),eq:M.some(m=>/barra|maquina|mancuerna/.test(m.por))||d.eq==="banda"?"":d.eq});
    if(r)return {s:r,igual:M.every(m=>!!m.pose)};}
  return null;}
/* ---- HU-102: uno que no esta en ninguna lista, por las palabras de su nombre ----
   El mas parecido del buscador puede ser de otro gesto («Curl en máquina» da el curl
   femoral), asi que manda lo que dice el nombre. Cada renglon: como se llama, su
   musculo:patron y lo que lo desmiente. Con varios musculos el nombre no lo aclara, y se
   pregunta entre esos; con "?" se pregunta sin sugerir; sin musculo (":cardio") no se
   pregunta. Gana el primero que casa: lo concreto va antes que lo general */
const BIB_DICE=[
  [/\bbanda (caminadora|sin fin|trotadora)\b/,":cardio"],[/\brodillas? al pecho\b.*\b(acostad|boca arriba|tumbad)/,"lumbar:estiramiento"],
  [/\bestira/,":estiramiento"],[/\bmovilidad|\bcirculos?\b|\brespira|^mover\b|^movimiento/,":movilidad"],[/\bequilibrio\b/,":equilibrio"],
  [/\b(spinning|elipticas?|bici|bicis|bicicletas?|trote|trotar|correr|caminar|caminata|caminadora|escaladora|nadar|natacion|baile|bailar|bailoterapia|zumba|rumba|aerobicos?|cardio|maquina de remo|remoergometro|saltar (la |el )?(cuerda|lazo|soga))\b/,":cardio",/\bpuntas\b|\bpuntillas\b|abdom|granjer|zancad|desplant|estocad|banda|press|curl|\boso\b|cangrej|monstruo|lateral|\blado\b|pared|peso|mancuern|pantorr/],
  /* dos gestos en uno: cual cuenta lo dice quien lo hace */
  [/(sentadill|zancad|estocad|desplant|peso muerto).*\b(press|curl|remo|elevacion|flexion|lagartija)|\bplancha.*\b(remo|press|curl)|\b(press|curl|remo)\b.*\b(plancha|sentadill|zancad)/,"?"],
  [/pantorrill|gemelo|soleo|\b(eleva|sub|levanta|alza).*\btalon|\b(par|pon|camin|march).*\bpunt(as|illas)\b/,"gemelo:gemelo",/tibial/],
  [/\bcuello\b|cervical/,"cuello:cuello",/\bremo\b/],
  [/antebrazo|\b(curl|flexion|extension) (de |con )?(la |las )?munecas?\b/,"antebrazo:antebrazo"],
  [/peso muerto.*(rumano|rigid|una pierna|femoral|isquio)|\brumano|buenos dias|good morning|^bisagra/,"isquios:cadera",/glute/],
  [/sentadill.*glute|prensa.*glute|glute.*(sentadill|prensa)/,"gluteo:rodilla"],[/(zancad|estocad|desplant|bulgar|step ?up).*glute/,"gluteo:zancada"],
  [/peso muerto.*glute|hip ?thrust|(empuje|elevacion|elevar) (de |la )?(la )?(cadera|pelvis)/,"gluteo:cadera"],
  [/\bglute|\bnalga|\bcola\b|\bpuente\b|pull ?through|extension de (la )?cadera|hiper ?extension inversa|\bpiernas? (hacia )?atras|patada.*(burro|atras)|abductor|abduccion|\b(abrir|apertura de|abre) (las |la )?(piernas?|cadera)\b|lateral(es)? de (la |las )?piernas?|\bpiernas?\b.*\b(lateral|de lado|al lado)/,"gluteo:aisla_gluteo",/hombro|plancha/],
  [/\baductor|aduccion|\b(cerrar|cierre de) (las )?piernas|\bingle\b|copenhag/,"aductores:aductores",/hombro/],
  [/\bcurl nordico|femoral|isquio|\bcurl\b.*\bpiernas?\b/,"isquios:aisla_isquios"],[/^flexion(es)? de (la |las )?piernas?\b|^flexion de (la |las )?rodillas?\b/,"isquios:aisla_isquios|cuadriceps:rodilla"],
  [/\bcurl\b.*\b(invers|invertid|pron)/,"antebrazo:antebrazo"],
  [/(press|flexion|lagartija|push ?up).*(cerrad|diamante)/,"triceps:empuje_h",/hombro|pierna|pecho/],
  [/\btricep|\bfrances|rompe ?craneo|skull|\bcopa\b/,"triceps:aisla_triceps",/sentadill/],
  [/^(maquina de )?fondos?\b.*\bpecho|\bdips?\b.*\bpecho/,"pecho:empuje_h"],[/^(maquina de )?fondos?\b|\bdips?\b/,"triceps:empuje_h"],
  [/dominada|pull ?up|chin ?up/,"espalda:traccion_v"],
  [/lumbar|espalda baja|hiper ?extension|\bsuperman|extension de (la )?(espalda|tronco)|banco romano/,"lumbar:lumbar"],
  [/abdom|crunch|oblicuo|\bplancha|pallof|lenador|woodchop|giros? rusos?|\brueda\b|dead ?bug|bicho muerto|\bhollow|\bcore\b|\bcintura\b|rotacion(es)? de(l)? (tronco|torso)|\b(eleva|levanta|sub|encog).*\b(piernas|rodillas)\b|rodillas? al pecho|^flexion(es)? lateral/,"core:core"],
  [/encogimiento|trapecio|shrug/,"trapecio_cuello:aisla_hombro"],
  [/face ?pull|\bpajaros?\b|(hombro|deltoide|vuelo|elevacion|apertura|mariposa|contractora|deck).*(posterior|invers|invertid)|(jalon|tiron|polea).*\b(cara|rostro)\b/,"delt_posterior:aisla_hombro"],
  [/\bremo\b.*\b(menton|cuello)|\bremo vertical/,"delt_lateral:aisla_hombro"],
  [/pull ?over.*(polea|cable|maquina)/,"espalda:aisla_espalda"],[/pull ?over/,"pecho:aisla_pecho|espalda:aisla_espalda"],
  [/\bjalon|pull ?down|\bjalar/,"espalda:traccion_v"],
  [/\bremo alto/,"espalda:traccion_h|delt_lateral:aisla_hombro",/maquina|hammer|polea/],[/\bremos?\b/,"espalda:traccion_h"],
  [/(press|prensa|empuje).*(hombro|militar|arnold|nuca|cabeza)|hombro.*\bpress|\bmilitar\b|^flexion(es)? .*(pica|pino)\b/,"delt_anterior:empuje_v"],
  [/(elevacion|vuelo|levanta).*frontal|frontal.*(elevacion|vuelo)/,"delt_anterior:aisla_hombro",/pierna/],[/(elevacion|vuelo|levanta).*lateral|hombro lateral|lateral(es)? de hombro/,"delt_lateral:aisla_hombro",/pierna|rodilla|tronco/],
  [/peso muerto|deadlift|bisagra|\bswing|balanceo.*(pesa|mancuern)/,"gluteo:cadera"],
  [/\bsalt(o|os|ar)\b.*(cajon|banco|sentadill)|sentadill.*\bsalt/,"cuadriceps:rodilla"],
  [/(zancad|estocad|desplant).*\blateral|\bcosac/,"aductores:zancada"],[/(zancad|estocad|desplant).*\bcruzad/,"gluteo:zancada"],
  [/zancad|estocad|desplant|\blunge|bulgar|step ?up|\b(sub|baj)[a-z]* .*(cajon|escalon|banco)/,"cuadriceps:zancada",/giro/],
  [/\btijeras?\b/,"cuadriceps:zancada|core:core"],[/sentadill.*\bsumo/,"gluteo:rodilla"],
  [/(press|prensa|empuje|maquina).*\bpecho|\bpress\b.*(banca|inclinad|declinad|\bplano|\bpiso|\bsuelo|horizontal)/,"pecho:empuje_h",/pierna/],
  [/sentadill|\bsquat|cuclilla|\bhack\b|\bjaca\b|\bpendulo\b|\bprensa\b|leg ?press|\bpress de piernas?\b|\bsissy\b|\b(levantarse|pararse)\b.*(silla|sofa|cama)|sentarse.*(pararse|levantarse)/,"cuadriceps:rodilla",/brazo/],
  [/cuadricep|extension(es)? de (la |las )?(piernas?|rodillas?)/,"cuadriceps:aisla_cuadriceps"],
  [/\baperturas?\b.*\bbanda/,"pecho:aisla_pecho|delt_posterior:aisla_hombro",/pecho|pierna|cadera/],[/\baperturas?\b|\bcruces?\b|mariposa|contractora|\bdeck\b|crossover/,"pecho:aisla_pecho",/pierna|cadera/],
  [/lagartija|push ?up|\bflexiones\b|^flexion .*(brazo|pecho|pared|piso|inclinad|declinad|toque)/,"pecho:empuje_h",/^flexion(es)? de (la |el |los |las )?(cadera|cuello|tobillo|muneca|hombro|tronco|codo|pierna|rodilla)|escapular/],
  [/\bcurl\b.*\bacostad/,"isquios:aisla_isquios|biceps:aisla_biceps"],[/\bcurl|\bbicep|predicador|\bscott\b|\bmartillo/,"biceps:aisla_biceps",/\bpress/],
  [/extension.*(cabeza|polea|cuerda|lazo)/,"triceps:aisla_triceps"],[/\bextension/,"triceps:aisla_triceps|cuadriceps:aisla_cuadriceps|lumbar:lumbar",/toracic|dorsal|tobillo|dedo/],
  [/\bpatada/,"gluteo:aisla_gluteo|triceps:aisla_triceps"],[/\bpress\b|\bempuje\b/,"pecho:empuje_h|delt_anterior:empuje_v"],
  [/\bhombro|deltoide/,"delt_lateral:aisla_hombro|delt_anterior:empuje_v|delt_posterior:aisla_hombro",/rotacion/],
  [/^(maquina (de |para )?)?(el |la )?pecho\b/,"pecho:empuje_h"],[/^(maquina (de |para )?)?(el |la )?espalda\b/,"espalda:traccion_h",/pared|piso/],
  [/^(maquina (de |para )?)?(el |los )?brazos?\b/,"biceps:aisla_biceps|triceps:aisla_triceps"],[/^(maquina (de |para )?)?(la |las )?piernas?\b/,"cuadriceps:rodilla|isquios:aisla_isquios|gluteo:aisla_gluteo"]];
/* el aparato: el que se nombra y, si no, el que va con ese gesto */
const BIB_CON=[[/\bbanda (caminadora|sin fin|trotadora)\b/,"maquina"],[/\b(bandas?|ligas?|cauchos?|elasticos?)\b/,"banda"],[/mancuerna|\bpesas?\b|kettlebell|\bdiscos?\b/,"mancuerna"],[/\b(maquina|smith|multipower)\b/,"maquina"],[/\bpoleas?\b|\bcables?\b/,"polea"],[/\bbarra fija\b|\bparalelas\b/,"pullbar"],[/\bbarra\b/,"barra"],[/\bremo (al|hasta el) (cuello|menton)\b|\bremo vertical\b/,"barra"],
  [/\bsilla\b/,"silla"],[/\bpared\b/,"wall"],[/\b(hammer|pendulo|hack|jaca|prensa|contractora|deck)\b/,"maquina",/curl/],[/\bjalon|\bcruces?\b|pull ?down|crossover/,"polea"],[/dominada/,"pullbar"]];
/* el nombre en minusculas, sin tildes ni signos; el renglon que le toca; y sus [musculo, patron] */
const bibCon=n=>bibLlano(n).replace(/\+/g," y ").replace(/[^a-z0-9]+/g," ").trim(),bibCual=(L,t)=>L.find(x=>x[0].test(t)&&!(x[2]&&x[2].test(t))),
  bibDice=t=>{const r=bibCual(BIB_DICE,t);return !r||r[1]==="?"?[]:r[1].split("|").map(x=>x.split(":"));};
/* HU-123: la dosis con la que nace un ejercicio que nadie conoce, a mano o por el entrenador. Sale de lo
   que hace (pat) y cambia con donde se hace y para que, como en las rutinas de la app: en casa pesa menos
   y se hacen mas repeticiones; con objetivo de salud, dos series y menos descanso.
   o: {casa, salud, load: lleva kilos, hold: se aguanta} */
function dosisDe(pat,o){o=o||{};const D=((window.BIB||[]).dosis||{})[pat==="cuello"?"postura":pat]||[3,10,60],seg=typeof D[1]==="string",hold=seg||!!o.hold,
    fuerza=!/^(cardio|movilidad|estiramiento|postura|cuello|equilibrio)$/.test(pat);
  /* sin kilos se recupera antes, como en b() */
  let sets=D[0],reps=D[1],rest=D[2]>90&&!o.load?90:D[2];
  if(fuerza){if((o.casa||o.salud)&&reps===10&&pat!=="zancada")reps=12;if(o.casa)rest=Math.min(rest,90);
    if(o.salud){sets=Math.min(sets,2);rest=Math.min(rest,o.casa?45:75);}}
  return {sets:sets,reps:hold?undefined:reps,holdSec:seg?parseInt(D[1]):hold?30:undefined,rest:rest};}
/* deduceEj(nombre,{zona,eq,casa,salud}): lo que el nombre dice de un ejercicio, con los campos de uno
   de BIB. entre: los musculos entre los que no se aclara ([]: ninguno en particular), o null
   si no hay que preguntar. zona y eq: lo que dijo la persona, que manda. Las series y el
   descanso los da dosisDe, y los otros musculos son los que comparte la mayoria de los suyos */
function deduceEj(nombre,o){o=o||{};
  const con=bibCon(nombre),di=re=>re.test(con),MUS=/pecho|espald|bicep|tricep|cuadricep|isquio|femoral|glute|pantorrill|gemelo|aductor|\bingle|cuello|antebrazo|lumbar/,
    eq=o.eq||(bibCual(BIB_CON,con)||["",""])[1],mitad=con.split(/ (?:y|e|mas) /).map(bibDice).filter(m=>m.length&&m[0][0]);
  let l=bibDice(con);
  /* «Pecho y tríceps en máquina»: cada mitad dice el suyo */
  if(mitad.length>1){const m=[].concat(...mitad).filter((x,i,a)=>a.findIndex(y=>y[0]===x[0])===i);if(m.length>1)l=m;}
  const solo=l.length===1,quieto=solo&&!l[0][0]?l[0][1]:"";
  if(quieto==="estiramiento"&&di(MUS)){const m=bibDice(con.replace(/\bestira\w*/g,"").replace(/^( de| para| el| la| los| las)+ /,"").trim());if(m.length===1)l=[[m[0][0],quieto]];}
  const g=o.zona?l.find(x=>x[0]===o.zona)||[o.zona,quieto]:solo?l[0]:["",""],zona=g[0],pat=g[1],
    B=window.BIB||[],seg=dosisDe(pat).holdSec>0,
    suyos=B.filter(b=>b.pat===pat&&b.p[0]===zona),casi=f=>suyos.filter(f).length*2>suyos.length,
    pesa=di(/garrafa|botella|mochila|maleta|costal|\bbolsas?\b|lastr|\bcon peso\b|\bkilos?\b|balon medicinal/),lado=di(/\buna? (sola )?(mano|pierna|brazo)\b|unilateral|por lado|pallof|lenador/),
    hold=seg||di(/\bplancha|isometric|sostenid|\baguant|sentadill.* pared/)&&!di(/toque|\bgiro|eleva|salto|bajada|dinamic|\bremo|\bpress/),
    load=!hold&&!quieto&&!di(/sin (peso|equipo|aparato|nada)|peso corporal/)&&(/^(mancuerna|barra|maquina|polea)$/.test(eq)||pesa
      ||!eq&&!o.casa&&!di(/flexion|lagartija|push|plancha|puente|\bsalt|escalon|silla|sofa/)&&(!/^(core|lumbar|aisla_gluteo)$/.test(pat)||casi(b=>b.load)));
  return {p:zona?[zona]:[],s2:zona&&pat&&suyos.length?Object.keys(ZNAME).filter(z=>z!==zona&&z!=="core"&&z!=="flexor_cadera"&&casi(b=>b.s2.concat(b.p).indexOf(z)>=0)):[],
    eq:eq,pat:pat,t:(hold?"hold":"reps")+(lado||hold&&di(/plancha.*lateral/)?"_side":""),...dosisDe(pat,{casa:o.casa,salud:o.salud,load:load,hold:hold}),load:load,bw:load&&pesa&&di(/dominada|fondo/),pasos:[],entre:zona||solo?null:l.map(x=>x[0])};}
/* las que vienen sin dibujo: el original traia el de otro ejercicio (tools/figuras.py) */
const FIGS_VACIAS=["reverse-hyperextension","commando-pull-up"];
