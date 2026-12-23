/* La animacion de cada variante (HU-124): que figura se le pone a un ejercicio por su nombre,
   suya o del mismo gesto, y como se dice, se elige y se ofrece. */
(function(){
  const F=Fixtures,K="gym_tiron",txt=e=>e?e.textContent.replace(/\s+/g," ").trim():"";
  /* Nombres de gimnasio y de casa, en español de Colombia y en ingles. Lo que debia salir se escribio
     mirando las figuras y antes que la regla: nombre|lo esperado|lo que tambien vale. «=» es la
     suya, «~» la del mismo gesto y «-» ninguna. Si se añade un renglon a BIB_MATIZ, su nombre va aqui.
     Una figura de otro gesto o de otra postura es peor que el mapa: ninguna puede salir */
  const NOMBRES=
`Press de banca con pausa|~bench-press; Press plano con barra|=bench-press; Press de banca agarre ancho|~bench-press; Press inclinado en Smith|=smith-machine-incline-bench-press
Press de banca en Smith|=smith-machine-bench-press; Press declinado en Smith|~decline-bench-press; Press inclinado con mancuernas agarre neutro|=neutral-grip-incline-press
Press plano con mancuernas a una mano|=one-arm-dumbbell-bench-press; Press de pecho en máquina Hammer|~machine-chest-press|=machine-chest-press; Press inclinado en máquina Hammer|-
Press declinado en máquina|-; Chest press|=machine-chest-press; Incline bench press|=incline-bench-press; Incline dumbbell press|=incline-dumbbell-press
Paused bench press|~bench-press; Spoto press|-; Press de pecho en el piso con mancuernas|-; Aperturas inclinadas con mancuernas|=incline-dumbbell-fly; Cruce de poleas a una mano|~cable-fly
Cruce de poleas de abajo hacia arriba|=low-to-high-cable-fly; Cruce de poleas bajas|=low-to-high-cable-fly; Pec deck a un brazo|~pec-deck; Flexiones con pausa|~push-up
Flexiones con manos elevadas|~incline-push-up|-|=incline-push-up; Flexiones con aplauso|=explosive-push-up|~explosive-push-up|-; Press de pecho con banda|-
Press de banca con agarre cerrado en Smith|=smith-machine-close-grip-bench-press; Press con mancuernas agarre cerrado|~dumbbell-bench-press|-
Fondos en paralelas con pausa|~dip; Fondos asistidos en máquina|-; Remo en máquina Hammer|~machine-row|=machine-row; Remo Hammer|~machine-row; Remo en T|=t-bar-row
Remo en T con pecho apoyado|=chest-supported-row|~chest-supported-row; Remo en barra T agarre cerrado|~t-bar-row; Remo con barra agarre supino|~barbell-row
Remo Yates|-|~barbell-row; Remo con mancuerna a una mano|=one-arm-dumbbell-row; Remo con mancuernas en banco inclinado|-; Remo sentado en polea con agarre ancho|~seated-row
Remo gironda|=seated-row|~seated-row; Remo en polea a una mano|=single-arm-cable-row; Remo bajo en polea con cuerda|~seated-row; Remo alto en polea|-
Remo en Smith|~barbell-row; Remo Pendlay|=pendlay-row; Seal row|-; Remo invertido en TRX|~inverted-row|-; Remo de pie con banda|=banded-row
Remo sentado con banda|-|~seated-row; Jalón a una mano arrodillado|~lat-pulldown
Jalón al pecho agarre neutro|~lat-pulldown|~close-grip-lat-pulldown|=close-grip-lat-pulldown; Jalón al pecho agarre supino|=underhand-lat-pulldown; Jalón tras nuca|-
Jalón con triángulo|~close-grip-lat-pulldown|=close-grip-lat-pulldown|~lat-pulldown; Jalón unilateral en máquina Hammer|~lat-pulldown
Jalón dorsal|=lat-pulldown|~lat-pulldown; Pulldown con brazos rectos|=straight-arm-pulldown; Pullover con cuerda en polea|~straight-arm-pulldown|=straight-arm-pulldown
Pullover con mancuerna|=dumbbell-pullover; Pullover en máquina|-; Dominadas agarre ancho|~pull-up; Dominadas con banda|~pull-up|-; Dominadas con pausa arriba|~pull-up; Chin ups|=chin-up
Face pull con cuerda|=face-pull|~face-pull; Face pull sentado|-; Encogimientos en Smith|~shrug; Encogimientos en máquina|-|~shrug
Hiperextensiones con disco|~back-extension; Superman alterno|~superman|-; Press militar con barra|=overhead-press; Press militar sentado con barra|=seated-military-press
Press militar en Smith|-; Press militar con mancuernas sentado|=seated-dumbbell-press|~seated-dumbbell-press
Press de hombro de pie con mancuernas a una mano|~standing-dumbbell-press; Press de hombro en máquina Hammer|~machine-shoulder-press|=machine-shoulder-press
Press Arnold sentado|-; Press Arnold de pie|=arnold-press|~arnold-press; Press Z|-; Press tras nuca|-; Elevaciones laterales a una mano|~lateral-raise
Elevación lateral en polea a una mano|~cable-lateral-raise; Elevaciones laterales sentado|-; Elevaciones laterales inclinado|-
Elevaciones laterales con banda|~lateral-raise|-; Elevaciones frontales con barra|~front-raise|-; Elevaciones frontales alternas con mancuernas|~front-raise|=front-raise
Pájaros sentado con mancuernas|-; Pájaros en máquina|=reverse-machine-fly; Peck deck inverso|-; Remo al mentón con mancuernas|=dumbbell-upright-row; Remo al mentón en polea|=cable-upright-row
Rotación externa con banda|-; Vuelos laterales|=lateral-raise; Shoulder press machine|=machine-shoulder-press; Lateral raise cable|=cable-lateral-raise
Curl de bíceps alterno|~bicep-curl|=bicep-curl|~incline-dumbbell-curl; Curl de bíceps con barra Z|=ez-bar-curl|~ez-bar-curl
Curl de bíceps con barra recta agarre ancho|~barbell-curl; Curl martillo sentado|-; Curl martillo alterno de pie|~hammer-curl
Curl martillo con cuerda|=rope-hammer-curl|~rope-hammer-curl; Curl predicador con mancuerna|=dumbbell-preacher-curl; Curl predicador en máquina|=machine-preacher-curl
Curl Scott con barra Z|=preacher-curl|~preacher-curl; Curl en banco inclinado con mancuernas|=incline-dumbbell-curl|~incline-dumbbell-curl
Curl araña con mancuernas|=prone-incline-dumbbell-curl; Curl en polea alta|=overhead-cable-curl; Curl bayesian en polea|-; Curl de bíceps en polea con barra recta|~cable-curl|=cable-curl
Curl concentrado en polea|-; Curl 21 con barra|~ez-bar-curl; Curl inverso en polea|-|~reverse-curl; Extensión de tríceps en polea con barra V|~tricep-pushdown
Extensión de tríceps en polea a una mano|~tricep-pushdown; Extensión de tríceps con cuerda|=rope-tricep-pushdown|~rope-tricep-pushdown
Pushdown con barra recta|=tricep-pushdown|~tricep-pushdown
Press francés con mancuernas|~dumbbell-skull-crusher|=dumbbell-skull-crusher|~single-dumbbell-skullcrusher|=single-dumbbell-skullcrusher; Press francés sentado con barra|-
Extensión de tríceps tras nuca con mancuerna|=dumbbell-overhead-tricep-extension|~dumbbell-overhead-tricep-extension
Extensión de tríceps sobre la cabeza con cuerda|~overhead-tricep-extension|=overhead-tricep-extension; Patada de tríceps en polea|-|~tricep-kickback
Fondos en banco con disco|~bench-dip; Fondos en banco con pies elevados|~bench-dip; Curl de muñeca sentado|-; Reverse curl barbell|=reverse-curl
Prensa pies altos|~leg-press; Prensa a una pierna|~leg-press; Prensa horizontal|-; Prensa 45 grados|=leg-press|~leg-press; Prensa sumo|~leg-press
Sentadilla con pausa|~squat|~bodyweight-squat; Sentadilla trasera con barra baja|~squat; Sentadilla frontal en Smith|~front-squat
Sentadilla en Smith con pies adelantados|~smith-machine-squat; Sentadilla hack inversa|-; Sentadilla hack pies juntos|~hack-squat; Sentadilla péndulo|-
Sentadilla búlgara con mancuernas|=bulgarian-split-squat|~bulgarian-split-squat; Sentadilla búlgara con barra|~bulgarian-split-squat
Sentadilla goblet con pesa rusa|~goblet-squat|=goblet-squat; Sentadilla zercher|=zercher-squat; Sentadilla sumo con pesa rusa|~dumbbell-sumo-squat; Box squat con barra|=barbell-box-squat
Sentadilla overhead|=overhead-squat; Zancadas caminando con barra|~walking-lunge; Zancada inversa en Smith|=smith-machine-reverse-lunge
Zancadas con mancuernas alternas|~walking-lunge|=walking-lunge; Estocada hacia atrás con barra|~reverse-lunge; Step up con barra|=barbell-step-up
Extensión de cuádriceps a una pierna|~leg-extension; Extensión de cuádriceps con pausa arriba|~leg-extension; Curl femoral sentado a una pierna|~seated-leg-curl
Curl femoral de pie|=standing-leg-curl; Curl femoral con mancuerna|-; Curl femoral con pelota|-; Peso muerto con mancuernas|=dumbbell-deadlift; Peso muerto con pausa|~deadlift
Peso muerto en déficit|~deadlift; Peso muerto a una pierna con mancuerna|=single-leg-romanian-deadlift|~single-leg-romanian-deadlift
Peso muerto piernas rígidas|~romanian-deadlift|-|=romanian-deadlift; Peso muerto rumano con pausa|~dumbbell-romanian-deadlift|~romanian-deadlift
Buenos días en Smith|=smith-machine-good-morning; Buenos días sentado|-; Hip thrust con pausa|~hip-thrust|~dumbbell-hip-thrust; Hip thrust a una pierna|-
Hip thrust con barra y banda|~hip-thrust|~banded-hip-thrust; Puente de glúteo con pies elevados|~glute-bridge; Patada de glúteo en polea|=cable-kickback|~cable-kickback
Patada de glúteo en máquina|=machine-glute-kickback; Abducción de cadera de pie en polea|=cable-standing-hip-abduction
Gemelos en prensa a una pierna|~leg-press-calf-raise; Gemelos sentado en máquina con pausa|~seated-calf-raise; Gemelos de pie en Smith|~standing-calf-raise|~calf-raise
Elevación de talones sentado|=seated-calf-raise|~seated-calf-raise; Pantorrilla a una pierna con mancuerna|~single-leg-calf-raise; Plancha con peso|~plank; Plancha alta|-
Plancha lateral con rodillas apoyadas|-; Elevación de piernas en paralelas|-|~seated-knee-tuck; Crunch en polea arrodillado|-; Crunch en máquina|-
Crunch con peso|=weighted-crunch|~weighted-crunch; Rueda abdominal de pie|-; Leñador en polea de abajo hacia arriba|-|~banded-woodchop; Press Pallof sentado|-
Giro de tronco sentado|-; Giro de tronco en silla|-; Giros de tronco|-; Giro ruso sin peso|~russian-twist|-|~weighted-russian-twist; Dead bug con peso|~dead-bug; Levantarse de la silla|-; Flexiones en la pared con pausa|~wall-push-up
Elevación de talones con apoyo en la silla|~calf-raise|-; Remo con banda en la puerta|~banded-row|-; Curl de bíceps con banda|~bicep-curl|-
Press de hombro con banda|-|~standing-dumbbell-press; Marcha sentado|-; Extensión de rodilla sentado en silla|-; Caminar en casa|-; Equilibrio en un pie|=single-leg-balance
Estiramiento de pantorrilla en la pared|=wall-calf-stretch|~wall-calf-stretch; Bicicleta reclinada|-; Burpees con salto|~burpee|=burpee; Thruster con mancuernas|-
Kettlebell swing a una mano|~kettlebell-swing; Clean and press|-; Caminata del granjero con pesas rusas|~farmer-carry; Battle ropes alternas|~battle-ropes; Box jump|-
Muscle up|-; Landmine press|=landmine-press; Hack squat machine|=hack-squat; Leg press feet high|~leg-press; Single leg press|~leg-press
Seated cable row wide grip|~seated-row; Single arm lat pulldown|~lat-pulldown; Hammer strength row|~machine-row; Smith machine incline press|=smith-machine-incline-bench-press
Paused squat|~squat|~bodyweight-squat; Dumbbell shoulder press seated|=seated-dumbbell-press; Standing calf raise|=standing-calf-raise; Cable crossover low to high|-
Reverse pec deck|-; Romanian deadlift dumbbell|=dumbbell-romanian-deadlift; Bulgarian split squat Smith|=smith-machine-bulgarian-split-squat
Tricep rope pushdown|=rope-tricep-pushdown; Preacher curl machine|=machine-preacher-curl; Incline hammer curl|-|~incline-dumbbell-curl
Press de pecho inclinado en Smith con pausa|~smith-machine-incline-bench-press; Press banca plano Smith|=smith-machine-bench-press
Press de banca agarre cerrado con pausa|~close-grip-bench-press; Press declinado con mancuernas a una mano|~decline-dumbbell-press
Press inclinado unilateral con mancuerna|~incline-dumbbell-press; Press de pecho sentado en máquina unilateral|~machine-chest-press
Press horizontal Hammer Strength|~machine-chest-press; Press convergente inclinado|-; Aperturas en polea sentado|-; Aperturas con mancuernas en el piso|-
Aperturas planas con mancuernas|=dumbbell-fly|~dumbbell-fly; Flexiones con pies en el banco|=decline-push-up|~decline-push-up|-; Flexiones a una mano|-
Dominadas a una mano|-; Plancha a una mano|-; Dominadas excéntricas|=negative-pull-up|~negative-pull-up|~pull-up
Dominadas supinas con lastre|=weighted-chin-up|~weighted-chin-up; Dominadas australianas|=inverted-row|~inverted-row|-
Jalón frontal con agarre abierto|=wide-grip-lat-pulldown|~wide-grip-lat-pulldown|~lat-pulldown; Jalón al pecho unilateral de rodillas|~lat-pulldown
Jalón en máquina convergente Hammer|~lat-pulldown|-; Jalón a la cara de rodillas|-; Remo con barra en Smith agarre supino|~barbell-row
Remo en punta|-|~t-bar-row|=t-bar-row; Remo en máquina agarre ancho|~machine-row
Remo en máquina con pecho apoyado|~machine-row|~chest-supported-row|=chest-supported-row|=machine-row; Remo unilateral en máquina|~machine-row; Remo renegado|-
Remo con pesa rusa a una mano|~one-arm-dumbbell-row; Remo al cuello con barra Z|=upright-row|~upright-row; Press militar de pie con pausa|~overhead-press
Press de hombro en Smith sentado|-; Push press con mancuernas|-|~push-press; Press de hombro alterno sentado con mancuernas|~seated-dumbbell-press
Elevaciones laterales con disco|~lateral-raise|-; Elevación frontal con disco sentado|-; Elevaciones laterales en máquina a una mano|~machine-lateral-raise
Encogimientos con mancuernas sentado|-; Encogimientos con barra por detrás|-|~shrug; Curl con barra Z agarre cerrado|~ez-bar-curl; Curl de bíceps en máquina|=machine-bicep-curl
Curl martillo en banco inclinado|-|~incline-dumbbell-curl; Curl femoral acostado con pausa|~leg-curl|~lying-leg-curl
Curl nórdico asistido con banda|~nordic-hamstring-curl|-; Extensión de tríceps acostado con barra|=skull-crusher|~skull-crusher; Extensión de tríceps sentado en máquina|-
Press francés en polea|=lying-cable-tricep-extension; Fondos lastrados con pausa|~weighted-dip; Sentadilla libre con barra|=squat|~squat; Sentadilla profunda con pausa abajo|~squat|~bodyweight-squat|-
Sentadilla con mancuernas|=dumbbell-squat; Sentadilla dividida con barra|~split-squat|-|~smith-machine-split-squat
Sentadilla con banda en las rodillas|~banded-squat|=banded-squat; Sentadilla en la pared con pelota|-; Prensa de piernas pies juntos abajo|~leg-press
Prensa de pantorrilla|=leg-press-calf-raise|~leg-press-calf-raise; Prensa de hombro en máquina|=machine-shoulder-press|~machine-shoulder-press|-
Prensa de pecho|=machine-chest-press|~machine-chest-press|-; Peso muerto sumo con pausa|~sumo-deadlift
Peso muerto rumano en Smith a una pierna|~smith-machine-romanian-deadlift|~single-leg-romanian-deadlift; Peso muerto con barra hexagonal agarre alto|~trap-bar-deadlift
Zancada lateral con pesa rusa|~dumbbell-lateral-lunge; Zancada búlgara con mancuernas pie elevado|~bulgarian-split-squat|-; Zancada con salto|-
Subida al cajón con mancuernas a una pierna|~step-up
Abducción de cadera acostado de lado|=side-lying-hip-abduction|~side-lying-hip-abduction|=side-lying-leg-raise|~side-lying-leg-raise; Abducción en máquina de pie|-
Aducción con banda de pie|-; Extensión de cadera en polea|=cable-kickback|~cable-kickback|-; Extensión de espalda en máquina|-; Hiperextensión en el piso|-|~superman
Plancha con arrastre de pesa|-; Crunch bicicleta lento|~bicycle-crunch; Crunch inverso en banco inclinado|-|~reverse-crunch
Elevación de piernas acostado con peso|~lying-leg-raise; Elevación de rodillas colgado con mancuerna|~hanging-knee-raise
Giro ruso con pesa rusa|~weighted-russian-twist|~russian-twist; Trote en el sitio|-|~high-knees; Estiramiento de cuádriceps acostado|-
Estiramiento de isquios sentado|=seated-forward-fold-stretch|~seated-forward-fold-stretch; Estiramiento de pecho en el piso|-; Círculos de brazos hacia atrás|~arm-circles
Gato camello sentado en silla|-; Rodilla al pecho acostado|-; Levantar los talones agarrada de la silla|-|~calf-raise; Remo en máquina con agarre neutro|~machine-row
Elevación lateral con polea por detrás|-|~cable-lateral-raise; Curl spider con barra Z|~spider-curl|=spider-curl
Extensión de tríceps en polea agarre inverso|=reverse-grip-tricep-pushdown; Sentadilla en máquina Smith con pausa|~smith-machine-squat
Aductores en máquina con pausa|~hip-adduction-machine; Press banca con cadenas|-|~bench-press; Press de banca con barra agarre inverso|~bench-press
Press inclinado con barra a 30 grados|~incline-bench-press|-; Press inclinado Smith agarre cerrado|~smith-machine-incline-bench-press
Press de pecho con mancuernas alternado|~dumbbell-bench-press; Press de pecho en polea de pie|-; Press en máquina para pecho|=machine-chest-press|~machine-chest-press|-
Aperturas declinadas con mancuernas|=decline-dumbbell-fly; Aperturas en máquina una mano|~pec-deck; Cruce de poleas alto con pausa|~cable-fly|-; Cruce de poleas arrodillado|-
Flexiones en anillas|-; Flexiones con banda|-|~push-up; Flexiones declinadas lentas|~decline-push-up; Flexiones diamante de rodillas|-|~diamond-push-up
Flexiones de rodillas con pausa|~knee-push-up; Fondos en anillas|-; Fondos en banco lentos|~bench-dip; Fondos en paralelas con ayuda de banda|-|~dip
Remo con barra a la cintura con pausa|~barbell-row|-; Remo sentado en máquina a una mano|~machine-row; Remo en T a una mano|~t-bar-row|-
Remo con mancuernas con pecho apoyado|-|~chest-supported-row; Remo con dos mancuernas inclinado con pausa|~dumbbell-bent-over-row|-
Remo en polea baja agarre cerrado|~seated-row|=seated-row; Remo en polea de pie|-|~single-arm-cable-row|=single-arm-cable-row; Remo gorila|-
Remo con mancuerna en plancha|-; Remo con toalla|-|=towel-row; Jalón con cuerda|~lat-pulldown|-
Jalón de pie con brazos estirados|=straight-arm-pulldown|~straight-arm-pulldown; Jalón al pecho con banda arrodillado|~banded-lat-pulldown; Jalón invertido|=underhand-lat-pulldown
Jalón abdominal en polea|-|~cable-crunch; Pull ups wide grip|~pull-up; Assisted pull ups|=assisted-pull-up|~assisted-pull-up
Dominadas asistidas en máquina agarre ancho|~assisted-pull-up; Dominadas supinas con pausa|~chin-up; Colgarse de la barra|=dead-hang|~dead-hang|-
Press militar sentado en máquina|=machine-shoulder-press|~machine-shoulder-press; Press militar con mancuernas de pie|=standing-dumbbell-press|~standing-dumbbell-press
Press de hombro con kettlebell a una mano|~one-arm-dumbbell-shoulder-press; Press de hombro arrodillado|-; Press cubano|-; Elevaciones laterales tumbado|-
Elevaciones laterales a 45 grados|-|~lateral-raise; Elevación lateral en máquina con pausa|~machine-lateral-raise
Elevaciones de hombro posterior en polea|~cable-rear-delt-fly|=cable-rear-delt-fly|-; Pájaros con pausa|~rear-delt-fly; Pájaros en banco inclinado|-|~prone-t-raise
Encogimientos con barra hexagonal|-|~shrug; Curl con mancuernas de pie a una mano|~bicep-curl; Curl con mancuernas sentado alterno|~incline-dumbbell-curl
Curl acostado con mancuernas|-; Curl con barra con pausa|~ez-bar-curl; Curl en polea a una mano|=one-arm-cable-curl; Curl en polea arrodillado|-
Curl concentrado con pausa|~concentration-curl; Curl inverso con barra Z|~reverse-curl|=reverse-curl; Curl de piernas|-|=leg-curl|~leg-curl
Curl de pierna acostado a una pierna|~leg-curl|~lying-leg-curl; Hammer curls|~hammer-curl|=hammer-curl
Overhead cable tricep extension|=overhead-tricep-extension|~overhead-tricep-extension
Copa a dos manos sentado|=dumbbell-overhead-tricep-extension|~dumbbell-overhead-tricep-extension|-; Extensión de tríceps en el piso|-
Rompecráneos con barra Z|=skull-crusher|~skull-crusher|-; Patada de tríceps con banda|-|~tricep-kickback; Sentadilla con barra en cajón|=barbell-box-squat
Sentadilla con barra y pausa de 3 segundos|~squat; Sentadilla frontal con mancuernas|-|~front-squat; Sentadilla en TRX|-
Sentadilla lateral|-|~lateral-lunge|=cossack-squat|~cossack-squat; Sentadilla goblet con pausa|~goblet-squat; Sentadilla isométrica en la pared|=wall-sit
Sentadilla asistida con silla|-|~bodyweight-squat; Sentadilla de cajón a una pierna|=single-leg-box-squat|~single-leg-box-squat; Prensa vertical|-
Prensa unilateral|~leg-press; Prensa 45 pies separados|~leg-press; Hack squat con pausa|~hack-squat
Zancada en Smith|-|~smith-machine-split-squat|~smith-machine-reverse-lunge|~walking-lunge|=smith-machine-reverse-lunge
Zancada trasera con mancuernas|=reverse-lunge|~reverse-lunge|-; Zancada caminando con pesas rusas|~walking-lunge; Zancada estática con mancuernas|~split-squat|=split-squat
Peso muerto con kettlebell|~dumbbell-deadlift; Peso muerto sumo con pesa rusa|~dumbbell-sumo-deadlift
Peso muerto rumano unilateral con mancuerna|=single-leg-romanian-deadlift|~single-leg-romanian-deadlift|~dumbbell-romanian-deadlift; Peso muerto con banda|-|~deadlift
Hip thrust en Smith con pausa|~smith-machine-hip-thrust; Hip thrust sentado en máquina|-|~smith-machine-hip-thrust; Puente de glúteo con pausa arriba|~glute-bridge
Puente con una pierna y pausa|~single-leg-glute-bridge; Patada de glúteo de pie sin peso|-|~cable-kickback|~banded-kickback
Abductores sentado con banda|=banded-seated-hip-abduction|~banded-seated-hip-abduction|-; Aductores con pelota|-
Elevación de talones en escalón|~calf-raise|~standing-calf-raise|-; Elevación de talones a una pierna con pausa|~single-leg-calf-raise; Gemelos en hack|-
Tibial anterior de pie|-; Plancha frontal con pausa|~plank|=plank; Plancha lateral con peso|~side-plank; Plancha lateral con elevación de pierna|-|~side-plank
Plancha en la pared|-; Abdominales en máquina|-; Abdominales con polea de pie|-; Elevación de piernas colgado con pausa|~hanging-leg-raise
Elevación de rodillas en silla romana con peso|~captains-chair-knee-raise; Rotación de tronco sentado|-; Bird dog con pausa|~bird-dog
Superman con pausa|~superman|~superman-hold; Caminar de lado con banda|=banded-lateral-walk|~banded-lateral-walk|-
Caminadora inclinada|=treadmill-incline-walk|~treadmill-incline-walk|-; Bicicleta spinning|-|=cycling|~cycling; Sentarse y levantarse sin manos|-
Marcha en el puesto con apoyo|-|~high-knees; Elevación de brazos con botellas|-; Remo sentado en silla con banda|-|~seated-row
Estiramiento de pecho en la puerta|=doorway-chest-stretch|~doorway-chest-stretch; Estiramiento de cuádriceps apoyado en la pared|-|~standing-quad-stretch
Estiramiento de glúteo sentado|-; Rotación de cadera de pie|-; Pararse en puntas y talones|-
  Jalón en polea|=lat-pulldown; Jalón al pecho en polea|=lat-pulldown; Jalón a una mano en polea|~lat-pulldown; Jalón a la cara en polea|=face-pull; Jalón a la cara|=face-pull
  Prensa de hombros|=machine-shoulder-press; Tríceps en polea|~tricep-pushdown; Pantorrilla en Smith|~standing-calf-raise; Pantorrilla sentado en Smith|-; Elevación de talones en el escalón|~calf-raise
  Colgado pasivo en barra|=dead-hang; Colgado activo en barra|=active-hang; Flexiones inclinadas en barra|=incline-push-up; Barra fija|=pull-up; Curl con barra|=ez-bar-curl; Contractora inversa|=reverse-machine-fly
Press plano con mancuernas agarre neutro|~dumbbell-bench-press; Press pecho sentado en máquina convergente|~machine-chest-press|=machine-chest-press
Cruce de poleas a la altura del pecho|~cable-fly|-; Aperturas planas en polea|-; Fondos en máquina asistida para pecho|-
Press de hombros en Smith sentado|~machine-shoulder-press|-; Elevaciones laterales sentado con mancuernas|-
Elevaciones laterales a una mano en polea por detrás|~cable-lateral-raise; Face pull arrodillado|-|~face-pull; Remo Yates con barra|~barbell-row
Jalón al pecho con cuerda|~lat-pulldown|~close-grip-lat-pulldown|-; Dominadas con banda elástica|-|~pull-up; Peso muerto déficit|~deadlift
Peso muerto rumano con pausa abajo|~dumbbell-romanian-deadlift|~romanian-deadlift; Sentadilla con barra baja (low bar)|~squat; Sentadilla con pausa en cajón|-
Sentadilla Zercher|=zercher-squat; Prensa horizontal a una pierna|-|~leg-press; Prensa pies juntos|~leg-press; Curl femoral de pie en máquina|=standing-leg-curl
Curl femoral tumbado con mancuerna|-|~lying-leg-curl; Hip thrust en máquina|=smith-machine-hip-thrust|~smith-machine-hip-thrust
Búlgara con barra|~bulgarian-split-squat; Elevación de talones en Smith|~standing-calf-raise|~calf-raise; Curl de bíceps con barra Z agarre ancho|~ez-bar-curl
Curl inclinado con mancuernas|=incline-dumbbell-curl|~incline-dumbbell-curl; Extensión de tríceps con barra V|~tricep-pushdown
Extensión de tríceps en polea con agarre supino|=reverse-grip-tricep-pushdown; Press francés sentado con barra Z|-; Plancha con brazos estirados|-|~plank
Abducción de cadera sentado en máquina|=hip-abduction-machine|~hip-abduction-machine; Flexiones con manos en el sofá|~incline-push-up|-
Sentarse y levantarse de la silla|-; Levantar talones agarrado de la silla|~calf-raise|-; Remo con banda sentado en el piso|-
Curl de bíceps con botellas de agua|~bicep-curl|-; Marcha sentado en la silla|-; Single arm cable pushdown|~tricep-pushdown; Cable row wide grip|~seated-row
Paused back squat|~squat; Incline smith press|=smith-machine-incline-bench-press; Dumbbell seated curl|=incline-dumbbell-curl|-; Chest supported dumbbell row|-|~chest-supported-row
Standing leg curl|=standing-leg-curl; Kneeling lat pulldown|~lat-pulldown|-; Reverse grip lat pulldown|=underhand-lat-pulldown; Deficit push up|~push-up|-
Spanish squat|-; Tibialis raise|-; Overhead squat|=overhead-squat; Larsen press|-|~bench-press; Z press|-`.split(/[;\n]/).map(l=>l.trim().split("|"));

  /* HU-130: los que mas se escriben, en español de Colombia y en ingles de gimnasio. Lo que debia salir se
     escribio antes que el arreglo y mirando las figuras: 31 no encontraban la suya («Landmine press arrodillado», «Military
     press», «Dumbbell curl», «Step ups») y dos daban otra («Sit ups», «Press francés»). Los primeros van a hacer trampa. «Curl de bíceps con mancuernas» es el de la app, que va en banco inclinado */
  const NOMBRES2=
`Extensión de tríceps agarre supino|~tricep-pushdown|-; Extensión de tríceps con agarre supino|~tricep-pushdown|-; Hip thrust unilateral|-; Single leg hip thrust|-; Empuje de cadera a una pierna|-|~single-leg-glute-bridge|=single-leg-glute-bridge; Hip thrust en máquina a una pierna|-; Giro ruso|=russian-twist; Russian twist sentado en silla|-; Step up a una pierna|~step-up|-; Sentadilla en Smith a una pierna|-; Abducción de cadera a una pierna en polea|=cable-standing-hip-abduction|~cable-standing-hip-abduction; Extensión de tríceps agarre invertido en polea|=reverse-grip-tricep-pushdown; Extensión de tríceps agarre neutro|-|~tricep-pushdown
Press banca con mancuernas en el piso|-; Floor press|-; Dumbbell floor press|-; Standing overhead press|=overhead-press|~overhead-press|-
Standing shoulder press|=standing-dumbbell-press|=overhead-press; Seated military press|-|=seated-dumbbell-press; Military press machine|=machine-shoulder-press|~machine-shoulder-press|-
Smith military press|-; Kneeling landmine row|-; Kneeling landmine squat|-; Landmine clean and press|-; Landmine push press|-; Landmine thruster|-; Press landmine con salto|-
Kneeling cable crunch|-|~cable-crunch; Kneeling overhead press|-; Kneeling shoulder press|-; Flat dumbbell fly|=dumbbell-fly|~dumbbell-fly; Flat back row|-|~barbell-row|=barbell-row
Flat push up|-|=push-up; Underhand barbell row|~barbell-row|-; Underhand curl|-|=bicep-curl; Overhand curl|-|~reverse-curl
Copa con polea|-|=overhead-tricep-extension|~overhead-tricep-extension
Copa con mancuerna a una mano|=single-arm-dumbbell-tricep-extension|~dumbbell-overhead-tricep-extension|~single-arm-dumbbell-tricep-extension; Curl con mancuernas acostado|-
Curl con mancuernas en banco inclinado|=incline-dumbbell-curl; Curl con mancuernas de pie|=bicep-curl|~bicep-curl; Curl con mancuernas martillo|=hammer-curl
Curl con mancuernas inverso|-|~reverse-curl; Curl de muñeca inverso|-|=wrist-extension; Curl de muñeca con mancuernas|-|~wrist-curl; Curl de muñeca por detrás|-; Dumbbell curl to press|-
Dumbbell curl squat|-; Step ups con salto|-; Lateral step ups|-|~step-up; Step up lateral|-|~step-up; RDL a una pierna|=single-leg-romanian-deadlift; RDL con barra|=romanian-deadlift
RDL en Smith|=smith-machine-romanian-deadlift; RDL con banda|-; RDL con pesa rusa|=kettlebell-romanian-deadlift|~kettlebell-romanian-deadlift
B stance RDL|-|~romanian-deadlift|~dumbbell-romanian-deadlift; Sit ups con peso|=weighted-crunch; Sit up declinado|=decline-sit-up; Decline sit ups|=decline-sit-up
Weighted sit ups|=weighted-crunch; Tuck sit ups|-; Adductor cable|=cable-standing-hip-adduction; Cable adductor|=cable-standing-hip-adduction; Adductor stretch|-|=butterfly-stretch; Giro ruso en polea|-; Giro ruso de pie|-
Triceps con polea alta sobre la cabeza|-|=overhead-tricep-extension|~overhead-tricep-extension; Patada de tríceps en polea alta|-|~tricep-kickback
Crunch de rodillas en polea alta|-|~cable-crunch; Abdominales en polea alta de pie|-; Abdominal en V|=v-up|-
Press francés con mancuerna|=single-dumbbell-skullcrusher|=dumbbell-skull-crusher; Press francés de pie|-; Press francés sentado|-; Press francés inclinado|=incline-barbell-tricep-extension
Press francés en banco declinado|-; Bent over barbell row underhand grip|~barbell-row|-; Bent over fly|-|=rear-delt-fly|=bent-over-rear-delt-raise|~rear-delt-fly
Captains chair leg raise|-|=captains-chair-knee-raise; Woodchopper con banda|=banded-woodchop; Woodchopper con mancuerna|-; Extensión de rodilla con banda|-
Extensión de rodilla a una pierna en máquina|~leg-extension; Extensión de rodilla sentado|-; Romanian split squat|-; Romanian chair|-
Silla romana|-|=captains-chair-knee-raise|=back-extension; 45 degree back extension|-|=back-extension|~back-extension; 45 degree calf raise|-|~calf-raise; Hombros con pesa|-
Empuje de trineo|-; Press Bradford|-; Tate press|=tate-press; Curl de cable tumbado|=lying-cable-curl
Landmine press arrodillado|~landmine-press; Press landmine de rodillas a una mano|~landmine-press; Half kneeling landmine press|~landmine-press
Press con barra anclada arrodillado|~landmine-press; Press en landmine|=landmine-press; Press landmine unilateral|=landmine-press|~landmine-press; Landmine squat|=landmine-squat
Sentadilla en landmine|=landmine-squat; Sentadilla con landmine|=landmine-squat; Remo landmine|=meadows-row; Meadows row|=meadows-row; Landmine row|=meadows-row|~t-bar-row|-
Peso muerto rumano landmine|=landmine-romanian-deadlift; Landmine RDL|=landmine-romanian-deadlift|-; Giro landmine|-; Landmine twist|-; Rotación en landmine|-; Hack squat landmine|-
Press landmine sentado|-; Bench press|=bench-press; Barbell bench press|=bench-press; Flat bench press|=bench-press|~bench-press; Dumbbell bench press|=dumbbell-bench-press
Flat dumbbell press|=dumbbell-bench-press|~dumbbell-bench-press; Incline dumbbell fly|=incline-dumbbell-fly; Dumbbell flyes|=dumbbell-fly; Cable fly|=cable-fly; Low to high cable fly|=low-to-high-cable-fly
Incline cable fly|=incline-cable-fly; Pec deck fly|=pec-deck; Machine fly|=pec-deck|~pec-deck|-; Decline bench press|=decline-bench-press; Push ups|=push-up; Knee push ups|=knee-push-up
Diamond push ups|=diamond-push-up; Wide push ups|=wide-push-up; Decline push ups|=decline-push-up; Pike push ups|=pike-push-up; Handstand push ups|=handstand-push-up; Pull ups|=pull-up
Weighted pull ups|=weighted-pull-up; Neutral grip pull ups|=neutral-grip-pull-up; Lat pulldown|=lat-pulldown; Wide grip lat pulldown|=wide-grip-lat-pulldown
Close grip lat pulldown|=close-grip-lat-pulldown; Underhand lat pulldown|=underhand-lat-pulldown; Straight arm pulldown|=straight-arm-pulldown; Barbell row|=barbell-row
Bent over row|=barbell-row|~barbell-row|=dumbbell-bent-over-row; Bent over barbell row|=barbell-row|~barbell-row
Dumbbell row|=one-arm-dumbbell-row|~one-arm-dumbbell-row|=dumbbell-bent-over-row; One arm dumbbell row|=one-arm-dumbbell-row; T bar row|=t-bar-row; Seated cable row|=seated-row
Chest supported row|=chest-supported-row; Inverted row|=inverted-row; Pendlay row|=pendlay-row; Cable row|=seated-row; Machine row|=machine-row; Seated machine row|=machine-row|~machine-row
Overhead press|=overhead-press; Military press|=overhead-press; Standing military press|=overhead-press|~overhead-press
Dumbbell shoulder press|=standing-dumbbell-press|=seated-dumbbell-press|~standing-dumbbell-press|~seated-dumbbell-press; Arnold press|=arnold-press; Lateral raises|=lateral-raise
Dumbbell lateral raise|=lateral-raise; Machine lateral raise|=machine-lateral-raise; Cable lateral raise|=cable-lateral-raise; Front raise|=front-raise; Dumbbell front raise|=front-raise
Plate front raise|=plate-front-raise; Cable front raise|=cable-front-raise; Rear delt fly|=rear-delt-fly; Reverse fly|=rear-delt-fly|~rear-delt-fly|=bent-over-rear-delt-raise
Bent over reverse fly|=rear-delt-fly|~rear-delt-fly|=bent-over-rear-delt-raise; Cable rear delt fly|=cable-rear-delt-fly; Face pulls|=face-pull; Upright row|=upright-row
Barbell upright row|=upright-row; Shrugs|=shrug; Barbell shrugs|=shrug; Dumbbell shrugs|=dumbbell-shrug; Push press|=push-press; Barbell curl|=ez-bar-curl|~ez-bar-curl
EZ bar curl|=ez-bar-curl; Biceps curl|=bicep-curl; Dumbbell curl|=bicep-curl; Dumbbell bicep curl|=incline-dumbbell-curl; Preacher curl|=preacher-curl
Incline dumbbell curl|=incline-dumbbell-curl; Concentration curl|=concentration-curl; Cable curl|=cable-curl; Spider curl|=spider-curl; Drag curl|=drag-curl; Reverse curl|=reverse-curl
Zottman curl|=zottman-curl; Wrist curl|=wrist-curl; Reverse wrist curl|=wrist-extension; Triceps pushdown|=tricep-pushdown; Tricep pushdown|=tricep-pushdown; Rope pushdown|=rope-tricep-pushdown
Skull crushers|=skull-crusher; Dumbbell skull crushers|=dumbbell-skull-crusher; Overhead tricep extension|=overhead-tricep-extension|=dumbbell-overhead-tricep-extension
Dumbbell overhead tricep extension|=dumbbell-overhead-tricep-extension; Tricep dips|=dip|~dip|=bench-dip|-; Dips|=dip; Bench dips|=bench-dip; Close grip bench press|=close-grip-bench-press
Tricep kickback|=tricep-kickback; JM press|-; Squat|=squat|=bodyweight-squat; Barbell squat|=squat; Back squat|=squat|~squat; Front squat|=front-squat; Goblet squat|=goblet-squat
Hack squat|=hack-squat; Reverse hack squat|-; Pendulum squat|-; Smith machine squat|=smith-machine-squat; Bulgarian split squat|=bulgarian-split-squat
Dumbbell bulgarian split squat|=bulgarian-split-squat|~bulgarian-split-squat; Split squat|=split-squat; Sissy squat|=sissy-squat; Pistol squat|=pistol-squat; Belt squat|=belt-squat
Leg press|=leg-press; 45 degree leg press|=leg-press|~leg-press; Leg extension|=leg-extension; Leg extensions|=leg-extension; Leg curl|=leg-curl|=lying-leg-curl
Seated leg curl|=seated-leg-curl; Lying leg curl|=lying-leg-curl|=leg-curl; Nordic curl|=nordic-hamstring-curl; Reverse nordic curl|-
Romanian deadlift|=romanian-deadlift|=dumbbell-romanian-deadlift; RDL|=romanian-deadlift|=dumbbell-romanian-deadlift; Dumbbell RDL|=dumbbell-romanian-deadlift
Single leg RDL|=single-leg-romanian-deadlift; Sumo deadlift|=sumo-deadlift; Trap bar deadlift|=trap-bar-deadlift; Deadlift|=deadlift; Rack pull|=rack-pull; Good mornings|=good-morning
Hip thrust|=hip-thrust|=dumbbell-hip-thrust; Barbell hip thrust|=hip-thrust; Smith machine hip thrust|=smith-machine-hip-thrust; Glute bridge|=glute-bridge; Cable kickbacks|=cable-kickback
Glute kickback|=cable-kickback|=machine-glute-kickback|=donkey-kick|-; Cable pull through|=cable-pull-through; Hip abduction machine|=hip-abduction-machine
Hip adduction machine|=hip-adduction-machine; Abductor machine|=hip-abduction-machine; Adductor machine|=hip-adduction-machine; Calf raise|=calf-raise|=standing-calf-raise
Seated calf raise|=seated-calf-raise; Leg press calf raise|=leg-press-calf-raise; Walking lunges|=walking-lunge; Reverse lunges|=reverse-lunge; Lateral lunge|=lateral-lunge
Curtsy lunge|=curtsy-lunge; Step ups|=step-up; Dumbbell step up|=step-up; Copenhagen plank|=copenhagen-plank; Plank|=plank; Side plank|=side-plank; Russian twist|=russian-twist
Bicycle crunch|=bicycle-crunch; Hanging leg raise|=hanging-leg-raise; Hanging knee raise|=hanging-knee-raise; Captains chair|=captains-chair-knee-raise; Ab wheel|=ab-wheel
Ab wheel rollout|=ab-wheel; Cable crunch|=cable-crunch; Cable woodchopper|=cable-woodchop; Pallof press|=pallof-press; Dead bug|=dead-bug; Bird dog|=bird-dog
Mountain climbers|=mountain-climber; V ups|=v-up; Sit ups|-; Leg raises|=lying-leg-raise|~lying-leg-raise|-; Hollow hold|=hollow-body-hold; Burpees|=burpee; Jumping jacks|=jumping-jack
Jump rope|=jump-rope; Battle ropes|=battle-ropes; Kettlebell swings|=kettlebell-swing; Farmers walk|=farmer-carry; Farmers carry|=farmer-carry; Sled push|-; Box jumps|-; Wall sit|=wall-sit
Bear crawl|=bear-crawl; Rowing machine|=rowing; Ski erg|=skierg; Assault bike|=assault-bike; Elliptical|=elliptical; Stair climber|=stair-climber; Stairmaster|=stair-climber
Treadmill|=walking|=treadmill-incline-walk; Incline treadmill walk|=treadmill-incline-walk; Press banca|=bench-press; Press plano|=bench-press|~bench-press|=dumbbell-bench-press
Press plano con mancuernas|=dumbbell-bench-press; Press de pecho con mancuernas|=dumbbell-bench-press; Press inclinado|=incline-bench-press|=incline-dumbbell-press
Press inclinado con barra|=incline-bench-press; Press inclinado mancuernas|=incline-dumbbell-press; Press declinado|=decline-bench-press|=decline-dumbbell-press
Press de pecho en máquina|=machine-chest-press; Press en máquina|=machine-chest-press|-; Pec deck|=pec-deck; Mariposa|=pec-deck|-; Contractora de pecho|=pec-deck
Aperturas con mancuernas|=dumbbell-fly; Aperturas en máquina|=pec-deck; Cruce de poleas|=cable-fly; Cruces en polea|=cable-fly; Cruce en polea alta|=cable-fly|~cable-fly
Crossover|=cable-fly|-; Lagartijas|=push-up; Flexiones de pecho|=push-up; Flexiones diamante|=diamond-push-up; Flexiones inclinadas|=incline-push-up; Fondos|=dip; Fondos en paralelas|=dip
Fondos en banco|=bench-dip; Fondos en silla|=chair-dip; Jalón al pecho|=lat-pulldown; Polea al pecho|=lat-pulldown|~lat-pulldown|-; Jalón en polea alta|~lat-pulldown|=lat-pulldown
Jalón agarre cerrado|=close-grip-lat-pulldown; Jalón agarre abierto|=wide-grip-lat-pulldown; Jalón agarre supino|=underhand-lat-pulldown; Dominadas|=pull-up; Dominadas asistidas|=assisted-pull-up
Dominadas lastradas|=weighted-pull-up; Dominadas supinas|=chin-up; Dominadas agarre neutro|=neutral-grip-pull-up; Remo con barra|=barbell-row
Remo con barra inclinado|=barbell-row|~barbell-row; Remo con mancuerna|=one-arm-dumbbell-row|~one-arm-dumbbell-row; Remo a una mano|=one-arm-dumbbell-row|~one-arm-dumbbell-row|-
Remo a una mano con mancuerna|=one-arm-dumbbell-row; Remo serrucho|=one-arm-dumbbell-row|-; Remo en polea baja|=seated-row; Remo sentado en polea|=seated-row; Remo en máquina|=machine-row
Remo barra T|=t-bar-row; Remo en barra T|=t-bar-row; Pullover en polea|=straight-arm-pulldown; Hiperextensiones|=back-extension; Hiperextensión lumbar|=back-extension
Extensión lumbar en banco romano|=back-extension; Press militar|=overhead-press
Press militar con mancuernas|=standing-dumbbell-press|=seated-dumbbell-press|~standing-dumbbell-press|~seated-dumbbell-press
Press de hombro con mancuernas|=standing-dumbbell-press|=seated-dumbbell-press; Press de hombro en máquina|=machine-shoulder-press; Press Arnold|=arnold-press
Elevaciones laterales|=lateral-raise; Elevaciones laterales con mancuernas|=lateral-raise; Laterales con mancuernas|=lateral-raise|-; Laterales en polea|=cable-lateral-raise|-
Vuelos laterales con mancuerna|=lateral-raise; Vuelos frontales|=front-raise; Elevación frontal con disco|=plate-front-raise; Elevaciones frontales en polea|=cable-front-raise
Pájaros con mancuernas|=rear-delt-fly|=bent-over-rear-delt-raise; Vuelos posteriores|=rear-delt-fly|=bent-over-rear-delt-raise; Hombro posterior en polea|=cable-rear-delt-fly|-
Face pull en polea|=face-pull; Remo al mentón|=upright-row; Remo al mentón con barra|=upright-row; Remo al cuello|=upright-row|~upright-row
Encogimientos de hombros con mancuernas|=dumbbell-shrug; Encogimientos con barra|=shrug; Encogimiento de trapecio|=shrug|=dumbbell-shrug|-; Curl con mancuernas|=bicep-curl
Curl de bíceps con mancuernas|=incline-dumbbell-curl; Curl con barra Z|=ez-bar-curl; Curl de bíceps con barra|=ez-bar-curl|~ez-bar-curl; Curl martillo|=hammer-curl
Curl martillo con mancuernas|=hammer-curl; Curl martillo en polea|=rope-hammer-curl; Curl predicador|=preacher-curl; Curl en banco Scott|=preacher-curl; Curl concentrado|=concentration-curl
Curl en polea|=cable-curl; Curl en polea baja|=cable-curl; Curl araña|=spider-curl; Curl inclinado|=incline-dumbbell-curl; Curl inverso|=reverse-curl; Curl de muñeca|=wrist-curl
Tríceps con lazo|=rope-tricep-pushdown|~rope-tricep-pushdown|-; Tríceps con cuerda|=rope-tricep-pushdown|~rope-tricep-pushdown|-
Tríceps en polea con cuerda|=rope-tricep-pushdown|~rope-tricep-pushdown|~tricep-pushdown; Extensión de tríceps en polea|=tricep-pushdown
Extensión de tríceps en polea alta|=tricep-pushdown|~tricep-pushdown; Extensión de tríceps en polea con lazo|=rope-tricep-pushdown|~rope-tricep-pushdown; Press francés|=skull-crusher
Press francés con barra Z|=skull-crusher|~skull-crusher; Rompecráneos|=skull-crusher; Copa de tríceps|=dumbbell-overhead-tricep-extension
Copa a una mano|=single-arm-dumbbell-tricep-extension|-; Copa con mancuerna|=dumbbell-overhead-tricep-extension; Patada de tríceps|=tricep-kickback
Patada de tríceps con mancuerna|=tricep-kickback; Press cerrado|=close-grip-bench-press; Press de banca agarre cerrado|=close-grip-bench-press; Sentadilla|=squat|=bodyweight-squat
Sentadilla libre|=squat|~squat|=bodyweight-squat; Sentadilla con barra|=squat; Sentadilla en Smith|=smith-machine-squat; Sentadilla Smith|=smith-machine-squat
Sentadilla en multipower|=smith-machine-squat; Sentadilla hack|=hack-squat; Hack|=hack-squat|-; Hacka|=hack-squat|-; Sentadilla goblet|=goblet-squat; Sentadilla copa|=goblet-squat
Sentadilla en copa con mancuerna|=goblet-squat; Sentadilla sumo|=dumbbell-sumo-squat|~dumbbell-sumo-squat; Sentadilla sumo con mancuerna|=dumbbell-sumo-squat
Sentadilla búlgara|=bulgarian-split-squat; Búlgara|=bulgarian-split-squat|-; Sentadilla búlgara en Smith|=smith-machine-bulgarian-split-squat; Sentadilla frontal|=front-squat
Sentadilla con salto|=jump-squat; Sentadilla en la pared|=wall-sit|-; Prensa|=leg-press; Prensa de piernas|=leg-press; Prensa inclinada|=leg-press|~leg-press
Extensión de cuádriceps|=leg-extension; Extensión de piernas|=leg-extension; Extensión de rodilla en máquina|=leg-extension; Sillón de cuádriceps|=leg-extension|-
Curl femoral|=leg-curl|=lying-leg-curl; Curl femoral acostado|=leg-curl|=lying-leg-curl; Curl femoral sentado|=seated-leg-curl; Femoral acostado|=leg-curl|=lying-leg-curl
Femoral sentado|=seated-leg-curl; Femoral en máquina|=leg-curl|=lying-leg-curl|~leg-curl|=seated-leg-curl|-; Camilla de femoral|=leg-curl|=lying-leg-curl|-
Curl nórdico|=nordic-hamstring-curl; Peso muerto|=deadlift; Peso muerto convencional|=deadlift|~deadlift; Peso muerto con barra|=deadlift
Peso muerto rumano|=romanian-deadlift|=dumbbell-romanian-deadlift; Peso muerto rumano con barra|=romanian-deadlift; Peso muerto rumano con mancuernas|=dumbbell-romanian-deadlift
Rumano con mancuernas|=dumbbell-romanian-deadlift; Peso muerto a una pierna|=single-leg-romanian-deadlift|~single-leg-romanian-deadlift; Peso muerto sumo|=sumo-deadlift
Peso muerto con barra hexagonal|=trap-bar-deadlift; Buenos días|=good-morning; Buenos días con barra|=good-morning; Hip thrust con barra|=hip-thrust
Hip thrust en Smith|=smith-machine-hip-thrust; Empuje de cadera|=hip-thrust|=dumbbell-hip-thrust|=glute-bridge; Puente de glúteo|=glute-bridge
Puente de glúteos a una pierna|=single-leg-glute-bridge; Patada de glúteo|=cable-kickback|=donkey-kick|=machine-glute-kickback|-; Patada en polea|=cable-kickback|-
Patada de burro|=donkey-kick; Abductores|=hip-abduction-machine; Abductores en máquina|=hip-abduction-machine; Abductora|=hip-abduction-machine|-; Aductores en máquina|=hip-adduction-machine
Aductora|=hip-adduction-machine|-; Abducción de cadera en máquina|=hip-abduction-machine; Abducción en polea|=cable-standing-hip-abduction|~cable-standing-hip-abduction|-
Pantorrilla de pie|=standing-calf-raise|=calf-raise; Pantorrilla sentado|=seated-calf-raise; Pantorrilla en prensa|=leg-press-calf-raise
Pantorrillas en máquina|=standing-calf-raise|=seated-calf-raise|~standing-calf-raise|-; Gemelos de pie|=standing-calf-raise|=calf-raise; Gemelos sentado|=seated-calf-raise
Elevación de talones|=calf-raise|=standing-calf-raise; Zancadas|=walking-lunge|=forward-lunge; Zancadas con mancuernas|=walking-lunge|=forward-lunge; Estocadas|=walking-lunge|=forward-lunge
Desplantes|=walking-lunge|=forward-lunge; Zancada inversa|=reverse-lunge; Zancadas hacia atrás|=reverse-lunge; Zancada lateral|=lateral-lunge; Subidas al cajón|=step-up
Subida al banco|=step-up; Step up con mancuernas|=step-up; Plancha|=plank; Plancha abdominal|=plank; Plancha lateral|=side-plank; Abdominales|=crunch; Crunch|=crunch
Crunch en polea|=cable-crunch; Crunch en polea alta|=cable-crunch|~cable-crunch; Abdominal bicicleta|=bicycle-crunch; Elevación de piernas|=lying-leg-raise|-
Elevación de piernas acostado|=lying-leg-raise; Elevación de piernas colgado|=hanging-leg-raise; Elevación de rodillas colgado|=hanging-knee-raise; Giros rusos|=russian-twist
Rueda abdominal|=ab-wheel; Leñador en polea|=cable-woodchop; Press Pallof|=pallof-press; Bicho muerto|=dead-bug; Escaladores|=mountain-climber; Saltos de tijera|=jumping-jack
Saltar lazo|=jump-rope; Lazo|=jump-rope|-; Caminadora|=walking|=treadmill-incline-walk; Trotadora|=running|=walking|=treadmill-incline-walk; Elíptica|=elliptical; Bicicleta estática|=cycling
Spinning|=cycling|-; Escaladora|=stair-climber; Máquina de remo|=rowing; Remoergómetro|=rowing; Caminata del granjero|=farmer-carry; Paseo del granjero|=farmer-carry
Columpio con pesa rusa|=kettlebell-swing|-; Swing con pesa rusa|=kettlebell-swing; Cuerdas de batalla|=battle-ropes; Sentadilla isométrica|=wall-sit|-
Peso muerto con mancuernas piernas rígidas|~dumbbell-romanian-deadlift|=dumbbell-romanian-deadlift|-; Press de banca con mancuernas|=dumbbell-bench-press
Remo con mancuernas inclinado|=dumbbell-bent-over-row; Press de hombro sentado con mancuernas|=seated-dumbbell-press; Press sentado con mancuernas|=seated-dumbbell-press
Hombro en máquina|-|=machine-shoulder-press; Rotación externa en polea|-; Sentadilla cosaca|=cossack-squat; Pistola|=pistol-squat|-; Bisagra de cadera con bastón|-; Halo con pesa rusa|-
Turkish get up|-; Press Svend|-; Pullover con mancuerna en banco|-; Remo en banco inclinado con barra|-|~chest-supported-row; Jalón de tríceps|=tricep-pushdown|~tricep-pushdown
Curl femoral en polea de pie|-; Kickback en polea|=cable-kickback|-; Curl Zottman|=zottman-curl; Press a una mano en polea|-
Prensa de pantorrillas sentado|-|=seated-calf-raise|=leg-press-calf-raise|~leg-press-calf-raise`.split(/[;\n]/).map(l=>l.trim().split("|"));

  escenario("Animación · la figura de cada nombre (HU-124)",F.vacio,()=>{
    test("a 511 nombres de verdad: la suya, la del mismo gesto o ninguna; nunca la de otro",async app=>{
      await app.w.bibCarga();const otra=[],falta=[],que=r=>r?(r.igual?"=":"~")+r.s:"-";expect(NOMBRES).toHaveLength(511);
      NOMBRES.forEach(([n,...e])=>{const r=que(app.w.figuraSuya({nombre:n}));if(e.indexOf(r)>=0)return;(r==="-"?falta:otra).push(n+": "+r+", y no "+e.join(" o "));});
      expect(otra).toEqual([]);expect(falta).toEqual([]);
      /* todas existen y se pintan */
      const B=app.w.BIB,mal=[].concat(...NOMBRES.map(x=>x.slice(1))).filter(x=>x!=="-"&&!B.some(b=>b.s===x.slice(1)));expect(mal).toEqual([]);});
    test("y a 542 más, como se dicen en el gimnasio, en español y en inglés; sin tildes y en mayúsculas, lo mismo",async app=>{
      await app.w.bibCarga();const mal=[],que=n=>{const r=app.w.figuraSuya({nombre:n});return r?(r.igual?"=":"~")+r.s:"-";};expect(NOMBRES2).toHaveLength(542);
      NOMBRES2.forEach(([n,...e])=>{const r=que(n);if(e.indexOf(r)<0)mal.push(n+": "+r+", y no "+e.join(" o "));});
      NOMBRES.concat(NOMBRES2).forEach(([n])=>{const r=que(n),s=que(n.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase());if(r!==s)mal.push(n+" sin tildes y en mayúsculas: "+s+", y no "+r);});
      expect(mal).toEqual([]);
      const mal2=[].concat(...NOMBRES2.map(x=>x.slice(1))).filter(x=>x!=="-"&&!app.w.BIB.some(b=>b.s===x.slice(1)));expect(mal2).toEqual([]);});
    test("con su aparato, su músculo y su patrón: afinan, y lo que no cuadra se queda en el mapa",async app=>{
      await app.w.bibCarga();const f=(n,o)=>{const r=app.w.figuraSuya(Object.assign({nombre:n},o));return r?(r.igual?"=":"~")+r.s:"-";};
      [["Press declinado en Smith",{eq:"maquina",p:["pecho"],pat:"empuje_h"},"~decline-bench-press"],["Remo en máquina Hammer",{eq:"maquina",p:["espalda"],pat:"traccion_h"},"~machine-row"],
        ["Jalón a una mano arrodillado",{eq:"polea",p:["espalda"],pat:"traccion_v"},"~lat-pulldown"],["Prensa pies altos",{eq:"maquina",p:["gluteo"],pat:"rodilla"},"~leg-press"],["Press de banca con pausa",{eq:"barra",p:["pecho"]},"~bench-press"],
        ["Press de banca con pausa",{eq:"mancuerna"},"~dumbbell-bench-press"],["Remo en T",{eq:"barra",p:["espalda"]},"=t-bar-row"],["Sentadilla en Smith",{eq:"maquina"},"=smith-machine-squat"],
        ["Elevaciones laterales",{eq:"banda",p:["delt_lateral"]},"~lateral-raise"],["Press de banca con pausa",{p:["biceps"]},"-"],["Remo en máquina Hammer",{pat:"cardio"},"-"],["",{},"-"],[null,{},"-"]]
        .forEach(([n,o,q])=>expect([n,JSON.stringify(o),f(n,o)]).toEqual([n,JSON.stringify(o),q]));expect(app.w.figuraSuya()).toBe(null);});
    test("la prestada no dice quién es: para no repetir un ejercicio sigue mandando la regla estricta",async app=>{
      await app.w.bibCarga();["Press declinado en Smith","Remo en máquina Hammer","Prensa pies altos","Press de banca con pausa","Jalón a una mano arrodillado"].forEach(n=>expect([n,app.w.figuraPara({nombre:n}),app.w.mismoEj(n)]).toEqual([n,null,""]));});
  });

  /* uno propio, en una rutina, con lo que se le diga */
  const PAR={s:"decline-bench-press",n:"Press declinado con barra"},
    U=o=>Object.assign({name:"Press declinado en Smith",type:"reps",sets:3,reps:10,rest:90,load:true,zona:"pecho",eq:"maquina",steps:["Acuéstate en el banco.","Empuja la barra guiada."]},o),
    pon=(app,o)=>{const D=F.vacio();D.rp_custom={u_p:U(o)};D.rp_extras={[K]:["u_p"]};app.reiniciarMemoria();app.sembrar(D);app.w.mergeCustom();},
    guiado=app=>{app.w.openRoutine(K);app.w.enterGuided();app.ev("stepi=steps.findIndex(s=>s.id==='u_p')");app.w.renderStep();},
    vacia=app=>{app.reiniciarMemoria();app.sembrar({});app.w.mergeCustom();};

  escenario("Animación · la prestada se ve y se dice (HU-124)",F.vacio,()=>{
    test("en la serie, en el descanso y en «Cómo se hace» dice a cuál se parece; la suya no dice nada",async app=>{
      const w=app.w;expect(await w.figuraLista(PAR.s)).toBe(true);
      pon(app,{par:PAR});expect([w.figuraDe("u_p"),app.ev("EX.u_p.fig")]).toEqual([PAR.s,undefined]);
      guiado(app);expect(app.$$("#guided .gver .figmov")).toHaveLength(1);expect(app.texto("#guided .gver .gpar")).toBe("Parecida a: Press declinado con barra");
      w.openMas("como");expect(app.texto("#masBody .gparl")).toBe("Parecida a: Press declinado con barra");expect(app.$$("#masBody .gdiag .figmov")).toHaveLength(1);await app.cierraMas();
      const q=app.doc.createElement("div");q.innerHTML=w.gverHTML(app.ev("steps[stepi]"),true);expect(txt(q)).toBe("Parecida a: Press declinado con barra");
      pon(app,{fig:PAR.s,par:{s:"leg-press",n:"Prensa"}});expect(w.figuraDe("u_p")).toBe(PAR.s);guiado(app);expect(app.$$("#guided .gver .figmov")).toHaveLength(1);
      expect(app.$$("#guided .gpar")).toHaveLength(0);expect(w.panelZona("u_p")).not.toContain("Parecida");vacia(app);});
    test("mientras llega no lo dice de un mapa y al llegar sale con el dibujo, sin que nada salte; si no llega, el mapa solo",async app=>{
      const w=app.w,FIG=w.FIGS;w.FIGS={};
      try{pon(app,{par:PAR});guiado(app);w.openMas("como");const como=()=>app.$("#masBody .gparl"),ve=()=>!!como()&&w.getComputedStyle(como()).visibility!=="hidden",alto=()=>app.$("#masBody .gdiag").parentElement.offsetHeight;
        expect([app.$$("#guided .gpar").length,ve()]).toEqual([0,false]);const a=alto();
        await w.figuraLista(PAR.s);expect([app.texto("#guided .gpar"),txt(como()),ve(),app.$$("#masBody .gparl").length,alto()]).toEqual(["Parecida a: "+PAR.n,"Parecida a: "+PAR.n,true,1,a]);await app.cierraMas();
        w.FIGS={};app.ev("figTarde['"+PAR.s+"']=true");w.renderStep();expect(app.$$("#guided .gpar")).toHaveLength(0);expect(w.panelZona("u_p")).not.toContain("Parecida");}
      finally{app.ev("figTarde['"+PAR.s+"']=false");w.FIGS=FIG;vacia(app);}});
    test("no es ese ejercicio: ni lo repite ni ocupa su sitio; la máquina que quita peso sí es la misma",async app=>{
      const w=app.w;await w.bibCarga();pon(app,{par:PAR});expect(w.mismoEj("Press declinado con barra")).toBe("");expect(w.estacionDe("u_p")).toBe(null);
      expect(w.creaEjercicio({fig:PAR.s})).toBeTruthy();expect(Object.values(app.leer("rp_custom")).map(c=>c.name)).toEqual(["Press declinado en Smith","Press declinado con barra"]);
      pon(app,{name:"Dominada asistida con pausa",load:false,par:{s:"assisted-pull-up",n:"Dominada asistida en máquina"}});expect(app.ev("EX.u_p.ayuda")).toBe(true);vacia(app);});
    test("una copia la trae entera; lo que no se entiende no pasa, y un nombre raro no es código",async app=>{
      const w=app.w,L=o=>w.limpia("rp_custom",{u_p:o}).u_p;expect(L({name:"a",par:PAR,sinFig:true})).toEqual({name:"a",par:PAR,sinFig:true});
      [{par:"x"},{par:[]},{par:{s:"leg-press"}},{par:{n:"Prensa"}},{par:null},{sinFig:"si"},{sinFig:1}].forEach(o=>expect([JSON.stringify(o),Object.keys(L(Object.assign({name:"a"},o)))]).toEqual([JSON.stringify(o),["name"]]));
      ["../sw","constructor",""].forEach(s=>{pon(app,{par:{s:s,n:"x"}});expect([s,w.figuraDe("u_p")]).toEqual([s,null]);});
      await w.figuraLista(PAR.s);pon(app,{par:{s:PAR.s,n:"<i>x</i>"}});guiado(app);expect(app.$$("#guided .gpar i")).toHaveLength(0);expect(app.texto("#guided .gpar")).toBe("Parecida a: <i>x</i>");expect(w.panelZona("u_p")).not.toContain("<i>x");vacia(app);});
    test.pintado("el rótulo no tapa el dibujo ni «Cómo se hace», del móvil de 320 al escritorio y con la letra grande",async app=>{
      const w=app.w,fr=app.frame,an=[fr.style.width,fr.style.height],R=app.doc.documentElement,mal=[],L={s:"incline-dumbbell-press",n:"Press inclinado con mancuernas en banco"},c=e=>e.getBoundingClientRect(),
        letra=e=>{const r=app.doc.createRange();r.selectNodeContents(e);return c(r);},pisa=(x,y)=>x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1;
      await w.figuraLista(L.s);
      try{pon(app,{par:L});for(const [a,h,z] of [[320,640,"200%"],[320,640,"150%"],[320,640,""],[360,740,"200%"],[360,740,"130%"],[390,844,""],[820,1180,""],[1440,900,""]]){
          fr.style.width=a+"px";fr.style.height=h+"px";R.style.fontSize=z;guiado(app);await app.espera(60);
          const g=c(app.$("#guided .gver")),p=letra(app.$("#guided .gpar")),f=c(app.$("#guided .gver .figmov")),t=[...app.$("#guided .gvl").children].map(c).filter(r=>r.width),n=x=>mal.push([a,z,x]);
          if(p.left<g.left-.5||p.right>g.right+.5||p.bottom>g.bottom+.5||p.top<g.top-.5)n("se sale");if(pisa(p,f))n("pisa el dibujo");if(f.height<40)n("dibujo de "+Math.round(f.height));
          if(t.some(r=>pisa(p,r)))n("pisa «Cómo se hace»");if(R.scrollWidth>a)n("desborda");}}
      finally{fr.style.width=an[0];fr.style.height=an[1];R.style.fontSize="";vacia(app);}
      expect(mal).toEqual([]);});
  });

  const oye=app=>app.ev("sordoT=hojaT=-Infinity"),ve=(app,id)=>app.$("#"+id).classList.contains("show"),cierra=(app,id)=>app.hasta(()=>!ve(app,id),3000,"cerrar "+id),
    escribe=(app,id,v)=>{const e=app.$("#"+id);e.value=v;e.dispatchEvent(new app.w.Event("input",{bubbles:true}));},val=(app,id)=>app.$("#"+id).value,
    cambia=(app,id,v)=>{const e=app.$("#"+id);e.value=v;e.dispatchEvent(new app.w.Event("change",{bubbles:true}));},
    form=async(app,id)=>{["planov","swapov"].forEach(i=>app.$("#"+i).classList.remove("show","sale"));oye(app);app.w.openRoutine(K);if(id)app.w.openEditCustom(K,id);else{app.w.openAddEx(K);oye(app);app.w.openCustomForm(K);}oye(app);await app.w.bibCarga();await null;},
    boton=(app,t)=>app.$$("#cx_fig .minibtn").find(b=>txt(b)===t),dice=app=>txt(app.$('#cx_fig [role="status"]')),
    guarda=async(app,id)=>{app.w.saveCustom(K,id);await cierra(app,"swapov");await app.espera(30);const c=app.leer("rp_custom");return id?c[id]:Object.values(c).pop();},
    elige=async(app,b,q,s)=>{b.click();oye(app);if(q)escribe(app,"figq",q);app.$('#figList [data-fig="'+s+'"]').click();await cierra(app,"planov");oye(app);};

  escenario("Animación · creando a mano (HU-124)",F.vacio,()=>{
    test("el nombre trae la suya o la parecida, y lo demás sale de lo que dice el nombre, no de la prestada",async app=>{
      vacia(app);await form(app);
      for(const [n,d,z,q] of [["Press declinado en Smith","Parecida a: Press declinado con barra","pecho","maquina"],["Remo en máquina Hammer","Parecida a: Remo sentado en máquina","espalda","maquina"],["Prensa a una pierna","Parecida a: Prensa inclinada","cuadriceps","maquina"],
        ["Remo en T con agarre ancho","Parecida a: Remo en T","espalda","maquina"],["Press con landmine","Animación: "+app.w.BIB.find(b=>b.s==="landmine-press").n,"delt_anterior",null],["Sentadilla péndulo","Sin animación: se verá el mapa de músculos","cuadriceps","maquina"]]){
        escribe(app,"cx_name",n);expect([n,dice(app),val(app,"cx_zona"),q===null?null:val(app,"cx_eq")]).toEqual([n,d,z,q]);}
      /* los pasos de otra máquina enseñarian otra cosa */
      escribe(app,"cx_name","Press declinado en Smith");expect(val(app,"cx_steps")).toBe("");expect(app.w.cxFalta()).toBe(false);
      const c=await guarda(app);expect([c.name,c.par,"fig" in c,"sinFig" in c,c.zona,c.eq,c.pat]).toEqual(["Press declinado en Smith",PAR,false,false,"pecho","maquina","empuje_h"]);
      await form(app);escribe(app,"cx_name","Press con landmine");const e=await guarda(app);expect([e.fig,"par" in e]).toEqual(["landmine-press",false]);vacia(app);});
    test("cambiar el aparato cambia la figura; con uno que no cuadra, el mapa",async app=>{
      vacia(app);await form(app);escribe(app,"cx_name","Press de banca con pausa");expect(app.ev("cx.par.s")).toBe("bench-press");
      cambia(app,"cx_eq","mancuerna");expect(app.ev("cx.par.s")).toBe("dumbbell-bench-press");cambia(app,"cx_eq","banda");expect([app.ev("cx.par"),dice(app)]).toEqual([null,"Sin animación: se verá el mapa de músculos"]);
      escribe(app,"cx_name","Press de banca");cambia(app,"cx_eq","mancuerna");expect(app.ev("cx.fig")).toBe("dumbbell-bench-press");vacia(app);});
    test("elegida a mano se queda aunque cambie el nombre, y dice a cuál se parece si no es ese ejercicio",async app=>{
      vacia(app);await form(app);escribe(app,"cx_name","Curl raro del profe");await elige(app,boton(app,"Elegir animación"),"curl martillo","hammer-curl");
      const n=app.w.BIB.find(b=>b.s==="hammer-curl").n;expect(dice(app)).toBe("Parecida a: "+n);expect([val(app,"cx_zona"),val(app,"cx_eq")]).toEqual(["biceps","mancuerna"]);
      escribe(app,"cx_name","Curl martillo cruzado");expect(dice(app)).toBe("Animación: "+n);escribe(app,"cx_name","Remo en T");expect(dice(app)).toBe("Parecida a: "+n);
      escribe(app,"cx_name","Curl raro del profe");const c=await guarda(app);expect([c.par,"fig" in c]).toEqual([{s:"hammer-curl",n:n},false]);vacia(app);});
    test("«Quitar» se recuerda: no vuelve con el nombre ni al editar, y elegir otra lo olvida",async app=>{
      vacia(app);await form(app);escribe(app,"cx_name","Press declinado en Smith");boton(app,"Quitar").click();expect(dice(app)).toContain("Sin animación");expect(txt(app.doc.activeElement)).toBe("Elegir animación");
      escribe(app,"cx_name","Press declinado en Smith con pausa");expect(dice(app)).toContain("Sin animación");const c=await guarda(app);expect([c.sinFig,"par" in c,"fig" in c]).toEqual([true,false,false]);
      const id=Object.keys(app.leer("rp_custom"))[0];await form(app,id);const d=await guarda(app,id);expect(d.sinFig).toBe(true);
      await form(app,id);await elige(app,boton(app,"Elegir animación"),"press declinado con barra",PAR.s);const e=await guarda(app,id);expect([e.par,"sinFig" in e]).toEqual([PAR,false]);
      /* editar sin tocarla la deja como estaba */
      await form(app,id);expect(dice(app)).toBe("Parecida a: "+PAR.n);escribe(app,"cx_name","Otro nombre");expect((await guarda(app,id)).par).toEqual(PAR);vacia(app);});
    test("no encontrarla no es decir que no: sin figura no queda apuntado nada",async app=>{
      vacia(app);await form(app);escribe(app,"cx_name","Sentadilla péndulo");const c=await guarda(app);expect(["fig","par","sinFig"].filter(k=>k in c)).toEqual([]);vacia(app);});
  });

  /* con el entrenador, y el mismo cliente falso que pruebas_crear.js */
  const suelta=app=>app.ev("sordoT=-Infinity;hojaT=-Infinity;typeof entToque==='undefined'||(entToque=-Infinity)"),
    DEF={biblioteca:null,musculo:null,ayudan:null,aparato:null,funcion:null,medida:"reps",lleva_peso:true,pasos:["Colócate firme.","Tira y baja despacio."],series:null,reps:null,segundos:null,descanso_s:null,rutina:K,como:null,con:null},
    uno=(n,m,a,f,o)=>Object.assign({tipo:"crear_ejercicio",nombre:n},DEF,{musculo:m,aparato:a,funcion:f},o),ult=app=>app.$$("#entLog .entcard").pop(),dib=app=>txt(ult(app).querySelector(".crdib span")),
    bot=(app,t)=>[...ult(app).querySelectorAll("button")].find(b=>txt(b)===t),bots=app=>[...ult(app).querySelectorAll(".crdib button")].map(txt),toca=(app,t)=>{suelta(app);bot(app,t).click();suelta(app);},
    otra=async(app,t,q,s)=>{toca(app,t);await app.hasta(()=>app.$("#figq"),3000,"la lista");if(q)escribe(app,"figq",q);suelta(app);app.$('#figList [data-fig="'+s+'"]').click();await cierra(app,"planov");await app.espera(30);suelta(app);},
    aplica=async app=>{toca(app,"Aplicar");await app.hasta(()=>!bot(app,"Aplicar")||ult(app).querySelector("[role=alert]"),3000,"aplicar");},suyo=(app,n)=>Object.values(app.leer("rp_custom")||{}).find(c=>c.name===n);
  let serie=0;
  async function charla(app,D){D=D||F.vacio();D.__crudo={ia_clave:"prueba-0000-no-es-una-clave-abcd"};D.ia_ajustes={consentimiento:{v:3,fecha:"2026-12-01"}};await app.arrancar(D);
    const f={cola:[],Anthropic:{APIError:class extends Error{}}},crea=async()=>f.cola.shift();f.cliente={messages:{create:crea},beta:{messages:{create:crea}},models:{list:async()=>({data:[]})}};app.w.__iaFalsa=f;
    suelta(app);app.$(".nav .entrb").click();await app.hasta(()=>app.$("#entTxt"),5000,"la hoja del entrenador");suelta(app);}
  async function di(app,t,...c){app.w.__iaFalsa.cola=[{content:[{type:"tool_use",id:"tf_"+(++serie),name:"proponer",input:{mensaje:"Listo.",cambios:c}}],stop_reason:"tool_use",usage:{input_tokens:300,output_tokens:400}},{content:[{type:"text",text:"No se puede."}],stop_reason:"end_turn",usage:{input_tokens:1,output_tokens:1}}];
    const n=app.$$("#entLog .entcard").length;suelta(app);escribe(app,"entTxt",t);app.$("#entGo").click();await app.hasta(()=>!app.ev("entS.fase"),8000,"la respuesta");suelta(app);if(app.$$("#entLog .entcard").length===n)throw new Error("no salió la tarjeta: "+app.texto("#entLog"));}

  escenario("Animación · en la tarjeta del entrenador (HU-124)",F.vacio,()=>{
    test("un ejercicio creado con la IA trae la suya o la parecida, dicho en la tarjeta, y al aplicar queda puesta",async app=>{
      await charla(app);
      for(const [n,m,a,f,d] of [["Press declinado en Smith","pecho","maquina","empuje_h","Parecida a: Press declinado con barra"],["Remo en máquina Hammer","espalda","maquina","traccion_h","Parecida a: Remo sentado en máquina"],["Prensa pies altos","gluteo","maquina","rodilla","Parecida a: Prensa inclinada"],
        ["Press de banca con pausa","pecho","barra","empuje_h","Parecida a: Press de banca con barra"],["Jalón a una mano arrodillado","espalda","polea","traccion_v","Parecida a: Jalón al pecho"]]){
        await di(app,"agrega "+n,uno(n,m,a,f));expect([n,dib(app),bots(app),!!ult(app).querySelector(".crfig svg,.crfig .fighueco")]).toEqual([n,d,["Cambiar","Quitar"],true]);expect(suyo(app,n)).toBe(undefined);
        await aplica(app);const c=suyo(app,n);expect([n,"Parecida a: "+(c.par||{}).n,"fig" in c,c.steps]).toEqual([n,d,false,DEF.pasos]);expect(bots(app)).toEqual([]);expect(dib(app)).toBe(d);}
      app.w.history.back();await cierra(app,"entov");});
    test("sin ninguna del mismo gesto se dice, y se elige ahí mismo; volver atrás en la lista no cierra al entrenador",async app=>{
      await charla(app);await di(app,"agrega sentadilla péndulo",uno("Sentadilla péndulo","cuadriceps","maquina","rodilla"));expect([dib(app),bots(app)]).toEqual(["Sin dibujo todavía: enseña los músculos.",["Elegir animación"]]);
      const antes=app.foto();toca(app,"Elegir animación");await app.hasta(()=>app.$("#figq"),3000,"la lista");expect([app.texto("#planTitle"),val(app,"figq"),app.$("#entov").inert]).toEqual(["Elige la animación","Sentadilla péndulo",true]);
      app.w.closePlan();await cierra(app,"planov");await app.espera(30);expect([ve(app,"entov"),app.$("#entov").inert,dib(app)]).toEqual([true,false,"Sin dibujo todavía: enseña los músculos."]);
      await otra(app,"Elegir animación","hack","hack-squat");const n="Sentadilla en máquina inclinada";expect([ve(app,"entov"),dib(app),bots(app)]).toEqual([true,"Parecida a: "+n,["Cambiar","Quitar"]]);expect(txt(app.doc.activeElement)).toBe("Cambiar");
      /* nada se escribe hasta aplicar, y los datos siguen siendo los que dijo el entrenador */
      const sin=o=>Object.assign({},o,{ia_charla:0});expect(sin(app.foto())).toEqual(sin(antes));await aplica(app);const c=suyo(app,"Sentadilla péndulo");expect([c.par,"fig" in c,c.zona,c.steps]).toEqual([{s:"hack-squat",n:n},false,"cuadriceps",DEF.pasos]);
      toca(app,"Deshacer");expect(suyo(app,"Sentadilla péndulo")).toBe(undefined);app.w.history.back();await cierra(app,"entov");});
    test("«Quitar» la deja sin ninguna y se recuerda; uno de la biblioteca también se cambia, sin perder lo suyo",async app=>{
      await charla(app);await di(app,"agrega press declinado en smith",uno("Press declinado en Smith","pecho","maquina","empuje_h"));toca(app,"Quitar");expect([dib(app),bots(app),txt(app.doc.activeElement)]).toEqual(["Sin animación: enseña los músculos.",["Elegir animación"],"Elegir animación"]);
      expect(ult(app).querySelectorAll(".crfig .figmov,.crfig .fighueco")).toHaveLength(0);await aplica(app);const c=suyo(app,"Press declinado en Smith");expect([c.sinFig,"par" in c,"fig" in c]).toEqual([true,false,false]);
      const b=app.w.BIB.find(x=>x.s==="landmine-press"),h=app.w.BIB.find(x=>x.s==="arnold-press");await di(app,"agrega press con landmine",uno("Press con landmine",null,null,null,{biblioteca:b.s,medida:null,lleva_peso:null,pasos:null}));expect(dib(app)).toBe("Animación: "+b.n);
      await otra(app,"Cambiar","arnold",h.s);expect(dib(app)).toBe("Parecida a: "+h.n);toca(app,"Quitar");await otra(app,"Elegir animación","landmine",b.s);expect(dib(app)).toBe("Animación: "+b.n);await otra(app,"Cambiar","arnold",h.s);
      await aplica(app);const d=suyo(app,b.n);expect([d.par,"fig" in d,d.zona,d.pat,d.steps]).toEqual([{s:h.s,n:h.n},false,b.p[0],b.pat,b.pasos]);app.w.history.back();await cierra(app,"entov");});
    test("a uno que ya tenía, el dibujo que propone el entrenador se dice si es de otro, y también se cambia o se quita",async app=>{
      const D=F.vacio();D.rp_custom={u_p:U({name:"Remo raro",zona:"espalda",eq:"polea"})};D.rp_extras={[K]:["u_p"]};await charla(app,D);
      const E=o=>Object.assign({tipo:"ejercicio_propio",ejercicio_id:"u_p",nombre:null,dibujo:null,pasos:null,borrar:false},o),mio=()=>app.leer("rp_custom").u_p,tr=(await app.w.bibCarga()).find(b=>b.s==="t-bar-row");
      await di(app,"ponle dibujo a mi remo raro",E({dibujo:"t-bar-row"}));expect([dib(app),bots(app)]).toEqual(["Parecida a: "+tr.n,["Cambiar","Quitar"]]);await aplica(app);expect([mio().par,"fig" in mio()]).toEqual([{s:"t-bar-row",n:tr.n},false]);
      toca(app,"Deshacer");expect("par" in mio()).toBe(false);await di(app,"se llama remo en T, y ponle el suyo",E({nombre:"Remo en T",dibujo:"t-bar-row"}));expect(dib(app)).toBe("Animación: "+tr.n);await aplica(app);expect([mio().name,mio().fig,"par" in mio()]).toEqual(["Remo en T","t-bar-row",false]);
      await di(app,"mejor otro",E({dibujo:"seated-row"}));toca(app,"Quitar");expect(dib(app)).toBe("Sin animación: enseña los músculos.");await aplica(app);expect([mio().sinFig,"par" in mio(),"fig" in mio()]).toEqual([true,false,false]);
      /* solo el nombre: la figura no se toca ni se ofrece ahí */
      await di(app,"cámbiale el nombre",E({nombre:"Remo del sábado"}));expect(ult(app).querySelectorAll(".crdib")).toHaveLength(0);await aplica(app);expect([mio().name,mio().sinFig]).toEqual(["Remo del sábado",true]);app.w.history.back();await cierra(app,"entov");});
    test("una rutina entera con ejercicios nuevos los crea con su figura; lo que diga «dib» el modelo no cuenta",async app=>{
      await charla(app);const N=(n,m,a,f)=>{const o=uno(n,m,a,f);["tipo","series","reps","segundos","descanso_s","rutina","como","con"].forEach(k=>{delete o[k];});return o;},ej=(e,o)=>Object.assign({ejercicio:e,series:null,reps:null,segundos:null,descanso_s:null,alternativas:null},o);
      await di(app,"ármame una de empuje",{tipo:"crear_rutina",nombre:"Empuje mío",grupo:"Gimnasio",minutos:null,aparatos:null,lista:[ej("Press declinado en Smith"),ej("extension_triceps_polea"),ej("elevaciones_laterales")],nuevos:[N("Press declinado en Smith","pecho","maquina","empuje_h")],dias:null,hoy:false,primero:null,a_proposito:true});
      await aplica(app);expect(suyo(app,"Press declinado en Smith").par).toEqual(PAR);
      await di(app,"agrega remo hammer",uno("Remo en máquina Hammer","espalda","maquina","traccion_h",{dib:{s:"leg-press",n:"x"}}));expect(dib(app)).toBe("Parecida a: Remo sentado en máquina");app.w.history.back();await cierra(app,"entov");});
  });

  escenario("Animación · a los que ya tenía se les ofrece (HU-124)",F.vacio,()=>{
    /* «Remo en T», creado hace tiempo, salia con el mapa teniendo figura */
    const V=(...l)=>{const D=F.vacio();D.rp_custom={};l.forEach(([id,o])=>{D.rp_custom[id]=U(o);});D.rp_extras={[K]:l.map(x=>x[0])};return D;},T={name:"Remo en T",zona:"espalda",eq:"barra"},
      siembra=(app,D)=>{app.reiniciarMemoria();app.sembrar(D);app.w.mergeCustom();oye(app);},of=app=>app.$$("#routine .exfig"),dicho=app=>of(app).map(e=>[e.closest(".ex").dataset.ex,txt(e.querySelector("p")),[...e.querySelectorAll("button")].map(txt)]),
      pulsa=(app,e,t)=>{oye(app);app.calma();[...e.querySelectorAll("button")].find(b=>txt(b)===t).click();},mio=(app,id)=>app.leer("rp_custom")[id];
    test("a la vista en su rutina y sin cambiar nada; «Ponerla» la pone en un toque, y se deshace",async app=>{
      const w=app.w;await w.bibCarga();siembra(app,V(["u_t",T]));const antes=app.leer("rp_custom");w.openRoutine(K);
      expect(dicho(app)).toEqual([["u_t","Hay una animación para este ejercicio.",["Ponerla","No, gracias"]]]);expect(!!of(app)[0].querySelector(".figmov,.fighueco")).toBe(true);expect([app.leer("rp_custom"),w.figuraDe("u_t")]).toEqual([antes,null]);
      pulsa(app,of(app)[0],"Ponerla");expect(mio(app,"u_t")).toEqual(Object.assign({},antes.u_t,{fig:"t-bar-row"}));expect(of(app)).toHaveLength(0);expect(w.figuraDe("u_t")).toBe("t-bar-row");expect(!!app.$('#routine .ex[data-ex="u_t"] .diag').querySelector(".figmov,.fighueco")).toBe(true);
      expect(app.texto("#toast")).toContain("Animación puesta");oye(app);w.deshaceLista();expect(app.leer("rp_custom")).toEqual(antes);expect(of(app)).toHaveLength(1);vacia(app);});
    test("si es de otro del mismo gesto lo dice, y se guarda como prestada",async app=>{
      const w=app.w;await w.bibCarga();siembra(app,V(["u_p",{}]));w.openRoutine(K);expect(dicho(app)[0].slice(0,2)).toEqual(["u_p","Hay una animación parecida: Press declinado con barra."]);
      pulsa(app,of(app)[0],"Ponerla");expect([mio(app,"u_p").par,"fig" in mio(app,"u_p")]).toEqual([PAR,false]);vacia(app);});
    test("«No, gracias» no vuelve a preguntar; ni a quien puso su video, eligió ninguna o ya tiene, ni si no hay",async app=>{
      const w=app.w;await w.bibCarga();siembra(app,V(["u_t",T]));w.openRoutine(K);pulsa(app,of(app)[0],"No, gracias");expect(mio(app,"u_t").sinFig).toBe(true);oye(app);w.deshaceLista();expect(["sinFig" in mio(app,"u_t"),of(app).length]).toEqual([false,1]);
      pulsa(app,of(app)[0],"No, gracias");expect(w.figuraDe("u_t")).toBe(null);w.openRoutine("gym_pierna");w.openRoutine(K);expect(of(app)).toHaveLength(0);
      siembra(app,V(["u_a",Object.assign({video:"aqz-KE_bpKQ"},T)],["u_b",Object.assign({sinFig:true},T)],["u_c",Object.assign({fig:"seated-row"},T)],["u_d",{par:PAR}],["u_e",{name:"Sentadilla péndulo",zona:"cuadriceps"}]));w.openRoutine(K);expect(dicho(app)).toEqual([]);vacia(app);});
    test("de a una: contestada la primera, sale la siguiente",async app=>{
      const w=app.w;await w.bibCarga();siembra(app,V(["u_t",T],["u_p",{}]));w.openRoutine(K);const a=dicho(app);expect(a).toHaveLength(1);pulsa(app,of(app)[0],"No, gracias");const b=dicho(app);expect(b).toHaveLength(1);expect([a[0][0],b[0][0]].sort()).toEqual(["u_p","u_t"]);vacia(app);});
    test("la biblioteca solo se pide si hay a quién ofrecerle; si tarda, no mueve la pantalla y sale la próxima vez",async app=>{
      await app.arrancar(V(["u_t",T]));const w=app.w;expect(w.BIB).toBe(undefined);w.openRoutine("gym_pierna");await app.espera(200);expect(w.BIB).toBe(undefined);
      const real=w.bibCarga;let da;w.bibCarga=()=>new Promise(ok=>{da=()=>real().then(ok);});
      try{w.openRoutine(K);await app.espera(900);da();await real();await app.espera(30);expect(of(app)).toHaveLength(0);}finally{w.bibCarga=real;}
      w.openRoutine(K);expect(of(app)).toHaveLength(1);
      await app.arrancar(V(["u_t",T]));app.w.openRoutine(K);await app.hasta(()=>of(app).length,3000,"la oferta, a tiempo");
      /* sin nada que ofrecer, tampoco se pide */
      await app.arrancar(V(["u_c",Object.assign({fig:"t-bar-row"},T)]));app.w.openRoutine(K);await app.espera(300);expect(app.w.BIB).toBe(undefined);});
    test("también en «Cómo se hace» mientras se entrena: se pone ahí y la serie sigue como estaba",async app=>{
      const w=app.w;await w.bibCarga();siembra(app,V(["u_p",{}]));guiado(app);app.ev("curReps=7");w.openMas("como");const e=app.$("#masBody .exfig");expect(txt(e.querySelector("p"))).toBe("Hay una animación parecida: Press declinado con barra.");
      const paso=app.ev("stepi");pulsa(app,e,"Ponerla");await w.figuraLista(PAR.s);expect(app.$$("#masBody .exfig")).toHaveLength(0);expect(app.texto("#masBody .gparl")).toBe("Parecida a: "+PAR.n);await app.cierraMas();
      expect([app.texto("#guided .gpar"),app.ev("stepi"),app.ev("curReps"),app.$$("#guided .gpb").length]).toEqual(["Parecida a: "+PAR.n,paso,7,0]);
      /* deshacer es solo de la figura: lo marcado en la serie no se pierde */
      oye(app);w.deshaceLista();expect([app.$$("#guided .gpar").length,app.ev("stepi"),app.ev("curReps"),"par" in mio(app,"u_p")]).toEqual([0,paso,7,false]);w.openMas("como");expect(app.$$("#masBody .exfig")).toHaveLength(1);await app.cierraMas();vacia(app);});
    test("cabe y se toca bien a 320 px con la letra al 200 %, y de ahí al escritorio",async app=>{
      const w=app.w,fr=app.frame,an=fr.style.width,R=app.doc.documentElement,mal=[];await w.bibCarga();
      try{siembra(app,V(["u_p",{}]));for(const [a,z] of [[320,"200%"],[320,""],[360,"130%"],[390,""],[1440,""]]){fr.style.width=a+"px";R.style.fontSize=z;w.openRoutine(K);const e=of(app)[0],c=e.getBoundingClientRect();
          e.querySelectorAll("p,button,.diag").forEach(x=>{const r=x.getBoundingClientRect();if(!r.width)return;if(r.left<c.left-.5||r.right>c.right+.5)mal.push([a,z,x.tagName,"se sale"]);if(x.tagName==="BUTTON"&&(r.height<43.5||r.width<43.5))mal.push([a,z,txt(x),r.height]);});if(R.scrollWidth>a)mal.push([a,z,"desborda"]);}}
      finally{fr.style.width=an;R.style.fontSize="";vacia(app);}expect(mal).toEqual([]);});
  });
})();
