/* Lo que algunos escenarios piden que la app traiga distinto. tests/prelude.js lo
   pone antes de que arranque.

   El programa del gimnasio de la v47 a la v64: tres rutinas de mas de una hora, de
   14 a 16 ejercicios. El de la app cabe en una hora (HU-144), y muchas pruebas no
   tratan de ese programa sino de lo que se hace con uno largo --acortarlo, dejarlo a
   medias, sus series de aproximacion, cambiar un puesto-- o lo comparan con
   referencias guardadas de entonces. Un escenario lo pide con F.largo(semilla). Lo que comprueba el programa
   de la app va sin el. Los datos son los de app-v64.js, sin tocar. */
window.PROGRAMA_LARGO={
rutinas:{
gym_empuje:{name:"Empuje",group:"Gimnasio",cls:"g",desc:"Pecho, hombro y tríceps",
  list:["caminadora", "circulos_brazos", "wall_angels", "rotacion_externa_db", "flexiones_inclinadas", "press_banca_db", "fondos_paralelas", "cruce_poleas", "press_hombro_db", "elevaciones_laterales", "extension_triceps_sobrecabeza_polea", "extension_triceps_polea", "remo_maquina", "elevacion_pantorrilla"],
  warm:["caminadora", "circulos_brazos", "wall_angels", "rotacion_externa_db", "flexiones_inclinadas"],
  secondary:["remo_maquina", "elevacion_pantorrilla"],
  swaps:{"extension_triceps_sobrecabeza_polea": ["extension_triceps_db"], "fondos_paralelas": ["fondos_banco"], "cruce_poleas": ["aperturas_db"], "press_banca_db": ["flexiones"], "remo_maquina": ["remo_polea"]},
  extras:["reverse_fly", "press_frances"],
  why:{press_banca_db:"el más pesado del día para el pecho, por eso va primero",
    fondos_paralelas:"pecho y tríceps a la vez, con más trabajo en la parte baja del pecho",
    cruce_poleas:"llega a la parte alta del pecho, que el press plano trabaja menos",
    press_hombro_db:"el principal para el hombro, empujando hacia arriba",
    elevaciones_laterales:"trabaja el lateral del hombro, que en el press de hombro solo acompaña",
    extension_triceps_sobrecabeza_polea:"el tríceps con el brazo arriba, que es donde más se estira",
    extension_triceps_polea:"el tríceps con el brazo abajo: completa el de brazo arriba",
    remo_maquina:"algo de espalda en un día de empuje, para no dejarla toda en Tirón",
    elevacion_pantorrilla:"unas series de gemelo también hoy, para no dejarlas todas en Pierna"}},
gym_pierna:{name:"Pierna",group:"Gimnasio",cls:"g",desc:"Pierna completa",
  list:["caminadora", "sentadilla_aire", "balanceo_pierna_frontal", "balanceo_pierna_lateral", "bisagra_cadera_pie", "elevacion_talones_pie", "hack_squat", "prensa_inclinada", "maquina_gluteo", "hiperextension_banco", "curl_femoral_sentado", "extension_cuadriceps", "curl_femoral", "elevacion_pantorrilla", "elevaciones_laterales", "pec_deck_inverso"],
  warm:["caminadora", "sentadilla_aire", "balanceo_pierna_frontal", "balanceo_pierna_lateral", "bisagra_cadera_pie", "elevacion_talones_pie"],
  secondary:["elevaciones_laterales", "pec_deck_inverso"],
  swaps:{"hack_squat": ["sentadilla_smith"], "maquina_gluteo": ["hip_thrust_db"]},
  extras:["sentadilla_bulgara", "aductores_maquina", "abductores_maquina"],
  why:{hack_squat:"tu sentadilla pesada: va primero, con las piernas descansadas",
    prensa_inclinada:"más cuádriceps y glúteo, con más repeticiones que la primera",
    maquina_gluteo:"aquí manda el glúteo, que en la sentadilla y la prensa solo acompaña",
    hiperextension_banco:"extiende la cadera con la pierna estirada, lo que no hacen los dos curl",
    curl_femoral_sentado:"los isquios doblando la rodilla sentado, que es como más se estiran",
    extension_cuadriceps:"el cuádriceps solo, sin ayuda del glúteo",
    curl_femoral:"los isquios otra vez, ahora con la cadera recta: completa el curl sentado",
    elevacion_pantorrilla:"el gemelo tiene aquí su día principal: en Empuje y en Tirón es un complemento",
    elevaciones_laterales:"unas series de hombro también hoy, para repartirlas en la semana",
    pec_deck_inverso:"la parte de atrás del hombro, para no dejarla toda en Tirón"}},
gym_tiron:{name:"Tirón",group:"Gimnasio",cls:"g",desc:"Espalda y bíceps",
  list:["caminadora", "gato_camello_pie", "apertura_toracica_rack", "colgado_escapular", "vuelos_posteriores_ligeros", "jalon_pecho", "remo_maquina", "pullover_polea", "pec_deck_inverso", "curl_barra", "curl_predicador", "curl_martillo_cruzado", "pec_deck", "elevaciones_laterales", "elevacion_pantorrilla"],
  warm:["caminadora", "gato_camello_pie", "apertura_toracica_rack", "colgado_escapular", "vuelos_posteriores_ligeros"],
  secondary:["pec_deck", "elevaciones_laterales", "elevacion_pantorrilla"],
  swaps:{"curl_barra": ["curl_biceps_db"], "pec_deck_inverso": ["reverse_fly"], "remo_maquina": ["remo_polea", "remo_invertido"]},
  extras:["curl_concentrado"],
  why:{jalon_pecho:"tirar desde arriba, para la espalda: de lo más pesado, por eso va primero",
    remo_maquina:"tirar hacia ti: completa el jalón, que tira desde arriba",
    pullover_polea:"espalda sin ayuda del bíceps: no repite ni el jalón ni el remo",
    pec_deck_inverso:"aquí manda la parte de atrás del hombro, que en el remo solo acompaña",
    curl_barra:"ahora manda el bíceps, que en el jalón y el remo solo ayudó",
    curl_predicador:"bíceps con el brazo apoyado: sin balanceo que ayude",
    curl_martillo_cruzado:"con el agarre neutro, el antebrazo ayuda más al bíceps",
    pec_deck:"el pecho otra vez en la semana, además de Empuje",
    elevaciones_laterales:"unas series de hombro también hoy, para no dejarlas todas en Empuje",
    elevacion_pantorrilla:"unas series de gemelo también hoy, para no dejarlas todas en Pierna"}}},
dosis:{
"gym_empuje": {"remo_maquina": {"sets": 3}, "elevacion_pantorrilla": {"sets": 2}}, "gym_tiron": {"elevaciones_laterales": {"sets": 3}, "elevacion_pantorrilla": {"sets": 2}}, "gym_pierna": {"elevaciones_laterales": {"sets": 2}, "pec_deck_inverso": {"sets": 2}}}};

/* Los 25 que no tuvieron dibujo hasta HU-142. Todos los de la app lo tienen ya, pero
   uno creado puede no tenerlo: lo que se ve entonces (los pasos y el mapa) se prueba
   con F.sinDibujo(semilla), que se lo quita a estos. */
window.SIN_DIBUJO="apertura_toracica_rack balanceo_pierna_lateral bisagra_cadera_pie chin_tuck cruce_poleas cuello_extension_manual cuello_flexion_supina cuello_lateral_manual elevador_escapula equilibrio_unipodal extension_toracica face_yoga gato_camello_pie isometricos_cervicales mandibula_platisma mewing_lengua movilidad_cervical open_book pec_deck_inverso piernas_pared respiracion_diafragmatica rotacion_externa_db tmj_mandibula trapecio_superior wall_angels".split(" ");
