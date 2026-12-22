/* Referencia de las listas de todas las rutinas en v47 (HU-86): los bloques que
   daba routineBuckets y los minutos, para los estados de pruebas_rutinas.js.
   Una fila es «id<original+*~por^$»: a quien sustituye, si es un agregado, si ya
   se hizo, el excluido, si era del calentamiento y si se dejo para el final.
   fabrica son las rutinas de la app en v47: si una version las cambia a proposito,
   lo que se compara sigue siendo como se arman, no lo que traen.
   Generada una vez con el index.html de v47 (git show ac145d3:index.html) y
   Pruebas.fotoRutinas(), que explica pruebas_rutinas.js. No se edita a mano. */
var REFERENCIA_RUTINAS_V47={
 "fabrica": {
  "cuello_rostro": {"list":["movilidad_cervical","cuello_flexion_supina","cuello_extension_manual","cuello_lateral_manual","encogimientos_db","reverse_fly","mewing_lengua","mandibula_platisma"]},
  "gym_empuje": {"list":["caminadora","circulos_brazos","wall_angels","rotacion_externa_db","flexiones_inclinadas","press_banca_db","fondos_paralelas","cruce_poleas","press_hombro_db","elevaciones_laterales","extension_triceps_sobrecabeza_polea","extension_triceps_polea","remo_maquina","elevacion_pantorrilla"],"warm":["caminadora","circulos_brazos","wall_angels","rotacion_externa_db","flexiones_inclinadas"],"secondary":["remo_maquina","elevacion_pantorrilla"],"extras":["reverse_fly","press_frances"],"swaps":{"extension_triceps_sobrecabeza_polea":["extension_triceps_db"],"fondos_paralelas":["fondos_banco"],"cruce_poleas":["aperturas_db"],"press_banca_db":["flexiones"],"remo_maquina":["remo_polea"]}},
  "gym_pierna": {"list":["caminadora","sentadilla_aire","balanceo_pierna_frontal","balanceo_pierna_lateral","bisagra_cadera_pie","elevacion_talones_pie","hack_squat","prensa_inclinada","maquina_gluteo","hiperextension_banco","curl_femoral_sentado","extension_cuadriceps","curl_femoral","elevacion_pantorrilla","elevaciones_laterales","pec_deck_inverso"],"warm":["caminadora","sentadilla_aire","balanceo_pierna_frontal","balanceo_pierna_lateral","bisagra_cadera_pie","elevacion_talones_pie"],"secondary":["elevaciones_laterales","pec_deck_inverso"],"extras":["sentadilla_bulgara","aductores_maquina","abductores_maquina"],"swaps":{"hack_squat":["sentadilla_smith"],"maquina_gluteo":["hip_thrust_db"]}},
  "gym_tiron": {"list":["caminadora","gato_camello_pie","apertura_toracica_rack","colgado_escapular","vuelos_posteriores_ligeros","jalon_pecho","remo_maquina","pullover_polea","pec_deck_inverso","curl_barra","curl_predicador","curl_martillo_cruzado","pec_deck","elevaciones_laterales","elevacion_pantorrilla"],"warm":["caminadora","gato_camello_pie","apertura_toracica_rack","colgado_escapular","vuelos_posteriores_ligeros"],"secondary":["pec_deck","elevaciones_laterales","elevacion_pantorrilla"],"extras":["curl_concentrado"],"swaps":{"curl_barra":["curl_biceps_db"],"pec_deck_inverso":["reverse_fly"],"remo_maquina":["remo_polea","remo_invertido"]}},
  "postura_completa": {"list":["gato_camello","wall_angels","extension_toracica","open_book","remo_inclinado","reverse_fly","glute_bridge","bird_dog","dead_bug","chin_tuck","isometricos_cervicales","tmj_mandibula","face_yoga"]},
  "postura_movilidad": {"list":["gato_camello","wall_angels","extension_toracica","open_book","glute_bridge","bird_dog","chin_tuck","movilidad_cervical","elevador_escapula"]},
  "salud_equilibrio": {"list":["marcha_sitio","movilidad_cervical","balanceo_pierna_lateral","wall_angels","elevacion_talones_pie","equilibrio_unipodal","sentadilla_silla","flexiones_pared","caminata_granjero","pallof_banda","dead_bug","piernas_pared","respiracion_diafragmatica"],"warm":["marcha_sitio","movilidad_cervical","balanceo_pierna_lateral","wall_angels","elevacion_talones_pie"],"extras":["open_book","isometricos_cervicales"],"swaps":{"flexiones_pared":["flexiones"],"sentadilla_silla":["sentadilla_goblet"]}},
  "salud_fuerza_a": {"list":["marcha_sitio","gato_camello","bisagra_cadera_pie","circulos_brazos","sentadilla_silla","zancada_estatica","flexiones_pared","press_hombro_db","abduccion_banda","dead_bug","flexor_cadera","respiracion_diafragmatica"],"warm":["marcha_sitio","gato_camello","bisagra_cadera_pie","circulos_brazos"],"extras":["elevacion_pantorrilla","pec_puerta"],"swaps":{"flexiones_pared":["flexiones"],"sentadilla_silla":["sentadilla_goblet"],"zancada_estatica":["zancadas_db"]}},
  "salud_fuerza_b": {"list":["marcha_sitio","gato_camello","extension_toracica","banda_pull_apart","remo_banda","peso_muerto_rumano_db","puente_gluteo_banda","remo_db","elevaciones_laterales","bird_dog","trapecio_superior","respiracion_diafragmatica"],"warm":["marcha_sitio","gato_camello","extension_toracica","banda_pull_apart"],"extras":["extension_triceps_db","chin_tuck"],"swaps":{"puente_gluteo_banda":["hip_thrust_db"],"remo_banda":["remo_inclinado"]}}
 },
 "sin nada": {
  "cuello_rostro": "|movilidad_cervical cuello_flexion_supina cuello_extension_manual cuello_lateral_manual encogimientos_db reverse_fly mewing_lengua mandibula_platisma||| # |movilidad_cervical cuello_flexion_supina cuello_extension_manual cuello_lateral_manual encogimientos_db reverse_fly mewing_lengua mandibula_platisma||| # 19'",
  "gym_empuje": "caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|press_banca_db fondos_paralelas cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea|remo_maquina elevacion_pantorrilla|| # caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|press_banca_db fondos_paralelas cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea|remo_maquina elevacion_pantorrilla|| # 62'",
  "gym_pierna": "caminadora sentadilla_aire balanceo_pierna_frontal balanceo_pierna_lateral bisagra_cadera_pie elevacion_talones_pie|hack_squat prensa_inclinada maquina_gluteo hiperextension_banco curl_femoral_sentado extension_cuadriceps curl_femoral elevacion_pantorrilla|elevaciones_laterales pec_deck_inverso|| # caminadora sentadilla_aire balanceo_pierna_frontal balanceo_pierna_lateral bisagra_cadera_pie elevacion_talones_pie|hack_squat prensa_inclinada maquina_gluteo hiperextension_banco curl_femoral_sentado extension_cuadriceps curl_femoral elevacion_pantorrilla|elevaciones_laterales pec_deck_inverso|| # 68'",
  "gym_tiron": "caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho remo_maquina pullover_polea pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado|pec_deck elevaciones_laterales elevacion_pantorrilla|| # caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho remo_maquina pullover_polea pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado|pec_deck elevaciones_laterales elevacion_pantorrilla|| # 64'",
  "postura_completa": "gato_camello|wall_angels extension_toracica open_book remo_inclinado reverse_fly glute_bridge bird_dog dead_bug chin_tuck isometricos_cervicales tmj_mandibula face_yoga||| # gato_camello|wall_angels extension_toracica open_book remo_inclinado reverse_fly glute_bridge bird_dog dead_bug chin_tuck isometricos_cervicales tmj_mandibula face_yoga||| # 21'",
  "postura_movilidad": "gato_camello|wall_angels extension_toracica open_book glute_bridge bird_dog chin_tuck movilidad_cervical elevador_escapula||| # gato_camello|wall_angels extension_toracica open_book glute_bridge bird_dog chin_tuck movilidad_cervical elevador_escapula||| # 14'",
  "salud_equilibrio": "marcha_sitio movilidad_cervical balanceo_pierna_lateral wall_angels elevacion_talones_pie|equilibrio_unipodal sentadilla_silla flexiones_pared caminata_granjero pallof_banda dead_bug piernas_pared respiracion_diafragmatica||| # marcha_sitio movilidad_cervical balanceo_pierna_lateral wall_angels elevacion_talones_pie|equilibrio_unipodal sentadilla_silla flexiones_pared caminata_granjero pallof_banda dead_bug piernas_pared respiracion_diafragmatica||| # 25'",
  "salud_fuerza_a": "marcha_sitio gato_camello bisagra_cadera_pie circulos_brazos|sentadilla_silla zancada_estatica flexiones_pared press_hombro_db abduccion_banda dead_bug flexor_cadera respiracion_diafragmatica||| # marcha_sitio gato_camello bisagra_cadera_pie circulos_brazos|sentadilla_silla zancada_estatica flexiones_pared press_hombro_db abduccion_banda dead_bug flexor_cadera respiracion_diafragmatica||| # 24'",
  "salud_fuerza_b": "marcha_sitio gato_camello extension_toracica banda_pull_apart|remo_banda peso_muerto_rumano_db puente_gluteo_banda remo_db elevaciones_laterales bird_dog trapecio_superior respiracion_diafragmatica||| # marcha_sitio gato_camello extension_toracica banda_pull_apart|remo_banda peso_muerto_rumano_db puente_gluteo_banda remo_db elevaciones_laterales bird_dog trapecio_superior respiracion_diafragmatica||| # 24'"
 },
 "agregados de catálogo, propio y opcional": {
  "gym_empuje": "caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|press_banca_db fondos_paralelas cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea reverse_fly+ dead_bug+|remo_maquina elevacion_pantorrilla|| # caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|press_banca_db fondos_paralelas cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea reverse_fly+ dead_bug+|remo_maquina elevacion_pantorrilla|| # 65'",
  "gym_tiron": "caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho remo_maquina pullover_polea pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado u_prop1+ curl_concentrado+|pec_deck elevaciones_laterales elevacion_pantorrilla|| # caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho remo_maquina pullover_polea pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado u_prop1+ curl_concentrado+|pec_deck elevaciones_laterales elevacion_pantorrilla|| # 73'",
  "postura_completa": "gato_camello|wall_angels extension_toracica open_book remo_inclinado reverse_fly glute_bridge bird_dog dead_bug chin_tuck isometricos_cervicales tmj_mandibula face_yoga trapecio_superior+||| # gato_camello|wall_angels extension_toracica open_book remo_inclinado reverse_fly glute_bridge bird_dog dead_bug chin_tuck isometricos_cervicales tmj_mandibula face_yoga trapecio_superior+||| # 23'",
  "salud_fuerza_a": "marcha_sitio gato_camello bisagra_cadera_pie circulos_brazos|sentadilla_silla zancada_estatica flexiones_pared press_hombro_db abduccion_banda dead_bug flexor_cadera respiracion_diafragmatica pec_puerta+||| # marcha_sitio gato_camello bisagra_cadera_pie circulos_brazos|sentadilla_silla zancada_estatica flexiones_pared press_hombro_db abduccion_banda dead_bug flexor_cadera respiracion_diafragmatica pec_puerta+||| # 25'"
 },
 "agregado que ya es un original cambiado": {
  "gym_empuje": "caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|press_banca_db fondos_paralelas aperturas_db<cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea cruce_poleas+ press_frances+|remo_maquina elevacion_pantorrilla|| # caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|press_banca_db fondos_paralelas aperturas_db<cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea cruce_poleas+ press_frances+|remo_maquina elevacion_pantorrilla|| # 74'"
 },
 "cambios para siempre, uno a un propio borrado": {
  "gym_empuje": "caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|flexiones<press_banca_db fondos_paralelas cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea|remo_maquina elevacion_pantorrilla|| # caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|flexiones<press_banca_db fondos_paralelas cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea|remo_maquina elevacion_pantorrilla|| # 56'",
  "gym_tiron": "caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho u_prop1<remo_maquina pullover_polea pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado|pec_deck elevaciones_laterales elevacion_pantorrilla|| # caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho u_prop1<remo_maquina pullover_polea pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado|pec_deck elevaciones_laterales elevacion_pantorrilla|| # 57'",
  "salud_fuerza_b": "marcha_sitio gato_camello extension_toracica banda_pull_apart|remo_inclinado<remo_banda peso_muerto_rumano_db puente_gluteo_banda remo_db elevaciones_laterales bird_dog trapecio_superior respiracion_diafragmatica||| # marcha_sitio gato_camello extension_toracica banda_pull_apart|remo_inclinado<remo_banda peso_muerto_rumano_db puente_gluteo_banda remo_db elevaciones_laterales bird_dog trapecio_superior respiracion_diafragmatica||| # 24'"
 },
 "un cambio que ya está en otro puesto": {
  "gym_tiron": "caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|remo_maquina<jalon_pecho remo_polea<remo_maquina pullover_polea pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado|pec_deck elevaciones_laterales elevacion_pantorrilla|| # caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|remo_maquina<jalon_pecho remo_polea<remo_maquina pullover_polea pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado|pec_deck elevaciones_laterales elevacion_pantorrilla|| # 64'"
 },
 "un agregado cambiado": {
  "gym_tiron": "caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho remo_maquina pullover_polea pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado curl_biceps_db<+curl_concentrado+|pec_deck elevaciones_laterales elevacion_pantorrilla|| # caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho remo_maquina pullover_polea pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado curl_biceps_db<+curl_concentrado+|pec_deck elevaciones_laterales elevacion_pantorrilla|| # 68'"
 },
 "excluidos con y sin alternativa": {
  "gym_empuje": "caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|flexiones<press_banca_db~press_banca_db fondos_paralelas cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea|remo_polea<remo_maquina~remo_maquina elevacion_pantorrilla|| # caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|flexiones<press_banca_db~press_banca_db fondos_paralelas cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea|remo_polea<remo_maquina~remo_maquina elevacion_pantorrilla|| # 59'",
  "gym_pierna": "caminadora sentadilla_aire balanceo_pierna_frontal balanceo_pierna_lateral bisagra_cadera_pie elevacion_talones_pie|hack_squat prensa_inclinada maquina_gluteo hiperextension_banco curl_femoral_sentado curl_femoral elevacion_pantorrilla|elevaciones_laterales pec_deck_inverso||extension_cuadriceps # caminadora sentadilla_aire balanceo_pierna_frontal balanceo_pierna_lateral bisagra_cadera_pie elevacion_talones_pie|hack_squat prensa_inclinada maquina_gluteo hiperextension_banco curl_femoral_sentado curl_femoral elevacion_pantorrilla|elevaciones_laterales pec_deck_inverso||extension_cuadriceps # 63'",
  "gym_tiron": "caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho remo_polea<remo_maquina~remo_maquina pullover_polea pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado|pec_deck elevaciones_laterales elevacion_pantorrilla|| # caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho remo_polea<remo_maquina~remo_maquina pullover_polea pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado|pec_deck elevaciones_laterales elevacion_pantorrilla|| # 61'",
  "postura_completa": "gato_camello|wall_angels extension_toracica open_book remo_inclinado reverse_fly glute_bridge chin_tuck isometricos_cervicales tmj_mandibula face_yoga|||bird_dog dead_bug # gato_camello|wall_angels extension_toracica open_book remo_inclinado reverse_fly glute_bridge chin_tuck isometricos_cervicales tmj_mandibula face_yoga|||bird_dog dead_bug # 17'",
  "postura_movilidad": "gato_camello|wall_angels extension_toracica open_book glute_bridge chin_tuck movilidad_cervical elevador_escapula|||bird_dog # gato_camello|wall_angels extension_toracica open_book glute_bridge chin_tuck movilidad_cervical elevador_escapula|||bird_dog # 11'",
  "salud_equilibrio": "marcha_sitio movilidad_cervical balanceo_pierna_lateral wall_angels elevacion_talones_pie|equilibrio_unipodal sentadilla_silla flexiones_pared caminata_granjero pallof_banda piernas_pared respiracion_diafragmatica|||dead_bug # marcha_sitio movilidad_cervical balanceo_pierna_lateral wall_angels elevacion_talones_pie|equilibrio_unipodal sentadilla_silla flexiones_pared caminata_granjero pallof_banda piernas_pared respiracion_diafragmatica|||dead_bug # 23'",
  "salud_fuerza_a": "marcha_sitio gato_camello bisagra_cadera_pie circulos_brazos|sentadilla_silla zancada_estatica flexiones_pared press_hombro_db abduccion_banda flexor_cadera respiracion_diafragmatica|||dead_bug # marcha_sitio gato_camello bisagra_cadera_pie circulos_brazos|sentadilla_silla zancada_estatica flexiones_pared press_hombro_db abduccion_banda flexor_cadera respiracion_diafragmatica|||dead_bug # 22'",
  "salud_fuerza_b": "marcha_sitio gato_camello extension_toracica banda_pull_apart|remo_banda peso_muerto_rumano_db puente_gluteo_banda elevaciones_laterales trapecio_superior respiracion_diafragmatica|||remo_db bird_dog # marcha_sitio gato_camello extension_toracica banda_pull_apart|remo_banda peso_muerto_rumano_db puente_gluteo_banda elevaciones_laterales trapecio_superior respiracion_diafragmatica|||remo_db bird_dog # 18'"
 },
 "excluido el del cambio y el agregado": {
  "cuello_rostro": "|movilidad_cervical cuello_flexion_supina cuello_extension_manual cuello_lateral_manual encogimientos_db mewing_lengua mandibula_platisma|||reverse_fly # |movilidad_cervical cuello_flexion_supina cuello_extension_manual cuello_lateral_manual encogimientos_db mewing_lengua mandibula_platisma|||reverse_fly # 16'",
  "gym_empuje": "caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|press_banca_db fondos_paralelas cruce_poleas~aperturas_db press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea|remo_maquina elevacion_pantorrilla||reverse_fly+ # caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|press_banca_db fondos_paralelas cruce_poleas~aperturas_db press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea|remo_maquina elevacion_pantorrilla||reverse_fly+ # 62'",
  "postura_completa": "gato_camello|wall_angels extension_toracica open_book remo_inclinado glute_bridge bird_dog dead_bug chin_tuck isometricos_cervicales tmj_mandibula face_yoga|||reverse_fly # gato_camello|wall_angels extension_toracica open_book remo_inclinado glute_bridge bird_dog dead_bug chin_tuck isometricos_cervicales tmj_mandibula face_yoga|||reverse_fly # 18'"
 },
 "hoy, uno por otro con series hechas": {
  "gym_tiron": "caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho* remo_invertido<jalon_pecho remo_maquina pullover_polea pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado|pec_deck elevaciones_laterales elevacion_pantorrilla|| # caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho remo_maquina pullover_polea pec_deck_inverso curl_barra curl_predicador curl_martillo_cruzado|pec_deck elevaciones_laterales elevacion_pantorrilla|| # 60'"
 },
 "hoy, lo dejado para el final": {
  "gym_empuje": "caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|fondos_paralelas cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea|remo_maquina elevacion_pantorrilla|press_banca_db$| # caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|press_banca_db fondos_paralelas cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea|remo_maquina elevacion_pantorrilla|| # 62'"
 },
 "hoy, recortada": {
  "gym_pierna": "caminadora sentadilla_aire balanceo_pierna_frontal balanceo_pierna_lateral bisagra_cadera_pie elevacion_talones_pie|hack_squat prensa_inclinada maquina_gluteo hiperextension_banco curl_femoral_sentado extension_cuadriceps curl_femoral elevacion_pantorrilla||| # caminadora sentadilla_aire balanceo_pierna_frontal balanceo_pierna_lateral bisagra_cadera_pie elevacion_talones_pie|hack_squat prensa_inclinada maquina_gluteo hiperextension_banco curl_femoral_sentado extension_cuadriceps curl_femoral elevacion_pantorrilla sentadilla_bulgara+|elevaciones_laterales pec_deck_inverso|| # 56'"
 },
 "hoy, adaptada": {
  "salud_fuerza_b": "marcha_sitio gato_camello extension_toracica banda_pull_apart|remo_banda peso_muerto_rumano_db puente_gluteo_banda elevaciones_laterales bird_dog trapecio_superior respiracion_diafragmatica||| # marcha_sitio gato_camello extension_toracica banda_pull_apart|remo_banda peso_muerto_rumano_db puente_gluteo_banda remo_db elevaciones_laterales bird_dog trapecio_superior respiracion_diafragmatica||| # 19'"
 },
 "hoy, excluido con series y visto de otro": {
  "gym_empuje": "caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|press_banca_db fondos_paralelas cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea|remo_polea<remo_maquina~remo_maquina elevacion_pantorrilla|| # caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|press_banca_db fondos_paralelas cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea|remo_polea<remo_maquina~remo_maquina elevacion_pantorrilla|| # 64'",
  "gym_tiron": "caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho remo_maquina* remo_polea<remo_maquina~remo_maquina pullover_polea pec_deck_inverso curl_barra* curl_predicador curl_martillo_cruzado press_frances*|pec_deck elevaciones_laterales elevacion_pantorrilla|| # caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho remo_polea<remo_maquina~remo_maquina pullover_polea pec_deck_inverso curl_biceps_db<curl_barra~curl_barra curl_predicador curl_martillo_cruzado|pec_deck elevaciones_laterales elevacion_pantorrilla|| # 57'"
 },
 "todo a la vez": {
  "gym_empuje": "caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|press_banca_db fondos_paralelas cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea reverse_fly+|remo_maquina elevacion_pantorrilla|| # caminadora circulos_brazos wall_angels rotacion_externa_db flexiones_inclinadas|press_banca_db fondos_paralelas cruce_poleas press_hombro_db elevaciones_laterales extension_triceps_sobrecabeza_polea extension_triceps_polea reverse_fly+|remo_maquina elevacion_pantorrilla|| # 65'",
  "gym_tiron": "caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho remo_maquina~remo_polea pullover_polea pec_deck_inverso curl_biceps_db<curl_barra* curl_barra curl_predicador curl_martillo_cruzado u_prop1+ curl_concentrado+ press_frances+|elevaciones_laterales elevacion_pantorrilla||pec_deck # caminadora gato_camello_pie apertura_toracica_rack colgado_escapular vuelos_posteriores_ligeros|jalon_pecho remo_maquina~remo_polea pullover_polea pec_deck_inverso curl_biceps_db<curl_barra curl_predicador curl_martillo_cruzado u_prop1+ curl_concentrado+ press_frances+|elevaciones_laterales elevacion_pantorrilla||pec_deck # 75'"
 },
 "azar": [
  "1gzmcug",
  "1uz0xza",
  "umndbd",
  "f04fsf",
  "qyafwg",
  "1f8uaww",
  "gv9kqk",
  "vrkek9",
  "aotqzs",
  "b2xeqt",
  "18re136",
  "l256mx",
  "11wxbwu",
  "zkztqe",
  "1rnlqgf",
  "sna0if",
  "13her6u",
  "kkc3zk",
  "1xqtn4g",
  "163mh61",
  "iboxr0",
  "byo42z",
  "aqdzc8",
  "uonir6",
  "ujuap3",
  "1bdazk8",
  "v2odb8",
  "k7y1oc",
  "1ncz4mx",
  "1oik0h5",
  "2l5hei",
  "1js450l",
  "136xfg4",
  "18jypqf",
  "1lz73cv",
  "1w6eu36",
  "xd1v3",
  "1gztj9k",
  "oikj7p",
  "17nfky8",
  "kgcxz7",
  "10jy6ju",
  "61twez",
  "1t6ndl6",
  "15hd8vl",
  "1t3ifa9",
  "6te3t1",
  "1hsgvfz",
  "2wx5js",
  "2ctp8t",
  "vvl6ir",
  "etp143",
  "1t10p8c",
  "sfy577",
  "9p36uc",
  "uqyy8e",
  "1kbq8fh",
  "xwc2om",
  "2emqxy",
  "mriogp"
 ]
};
