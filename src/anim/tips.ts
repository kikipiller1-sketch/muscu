/** Trois points clés par exercice, à lire avant la première série. */
const BENCH = ['Omoplates serrées et pieds bien à plat', 'Descends la barre jusqu’au bas des pectoraux', 'Pousse en gardant les poignets au-dessus des coudes'];
const DB_BENCH = ['Omoplates serrées, pieds à plat', 'Descends les haltères au niveau de la poitrine', 'Remonte en rapprochant les haltères sans les cogner'];
const PULLUP = ['Pars bras tendus, épaules engagées', 'Tire les coudes vers les côtes, poitrine vers la barre', 'Redescends lentement, sans te balancer'];
const PULLDOWN = ['Cuisses bien calées sous le boudin', 'Tire la barre vers le haut de la poitrine', 'Remonte en contrôlant, bras presque tendus'];
const SEATED_PRESS = ['Dos collé au dossier, abdos serrés', 'Pars à hauteur d’oreilles, coudes sous les mains', 'Pousse au-dessus de la tête sans cambrer'];
const CURL = ['Coudes collés au corps', 'Monte sans balancer le buste', 'Redescends lentement jusqu’en bas'];
const PUSHDOWN = ['Coudes fixes le long du corps', 'Tends complètement les bras en bas', 'Remonte lentement jusqu’à la poitrine'];
const WRIST = ['Avant-bras posés sur les cuisses', 'Seuls les poignets bougent', 'Amplitude complète, sans à-coups'];
const RDL = ['Jambes presque tendues, dos droit', 'Recule les fesses, la charge frôle les jambes', 'Remonte en poussant les hanches vers l’avant'];
const HIP_THRUST = ['Haut du dos sur le bord du banc', 'Pousse dans les talons, serre les fessiers en haut', 'Menton rentré, sans cambrer le bas du dos'];
const DIPS = ['Épaules basses, loin des oreilles', 'Descends jusqu’à ce que les bras forment un angle droit', 'Remonte sans verrouiller brutalement les coudes'];
const LATERAL = ['Coudes légèrement fléchis', 'Monte jusqu’à hauteur d’épaules, pas plus', 'Redescends lentement, sans élan'];

export const TIPS: Record<string, string[]> = {
  'developpe-couche-barre': BENCH,
  'developpe-couche-halteres': DB_BENCH,
  'developpe-incline-barre': ['Banc incliné à 30–45°', 'Descends la barre vers le haut des pectoraux', 'Garde les omoplates serrées tout du long'],
  'developpe-incline-halteres': ['Banc incliné à 30–45°', 'Haltères au niveau du haut de la poitrine', 'Pousse vers le haut en les rapprochant'],
  'developpe-decline': ['Jambes bien calées sous les boudins', 'Descends la barre vers le bas des pectoraux', 'Fais-toi aider pour sortir la barre'],
  'dips-pectoraux': ['Penche le buste vers l’avant', 'Coudes légèrement écartés', 'Descends jusqu’à sentir l’étirement des pectoraux'],
  pompes: ['Corps gainé, aligné des talons à la tête', 'Mains un peu plus larges que les épaules', 'Poitrine près du sol, puis pousse fort'],
  'presse-pectoraux': ['Règle le siège : poignées à hauteur de poitrine', 'Dos collé au dossier', 'Pousse sans verrouiller les coudes'],
  'ecarte-halteres': ['Coudes légèrement fléchis et fixes', 'Ouvre jusqu’à sentir l’étirement', 'Ferme comme pour enlacer un arbre'],
  'ecarte-poulie': ['Un pied devant pour la stabilité', 'Bras légèrement fléchis, fixes', 'Ramène les mains devant le bassin'],
  'pec-deck': ['Règle le siège : coudes à hauteur d’épaules', 'Rapproche les bras en serrant les pectoraux', 'Reviens lentement sans lâcher la charge'],

  tractions: PULLUP,
  'tractions-supination': ['Paumes vers toi, mains largeur d’épaules', ...PULLUP.slice(1)],
  'tirage-vertical': PULLDOWN,
  'tirage-vertical-serre': ['Poignée serrée, paumes face à face', ...PULLDOWN.slice(1)],
  'rowing-barre': ['Buste penché, dos plat', 'Tire la barre vers le nombril', 'Serre les omoplates en haut'],
  'rowing-haltere': ['Main et genou en appui, dos plat', 'Tire l’haltère vers la hanche', 'Le coude passe près du corps'],
  'tirage-horizontal': ['Dos droit, genoux légèrement fléchis', 'Tire la poignée vers le ventre', 'Serre les omoplates, puis relâche lentement'],
  'rowing-machine': ['Poitrine contre l’appui', 'Tire les coudes vers l’arrière', 'Serre les omoplates à chaque répétition'],
  'rowing-t-bar': ['Buste penché, dos plat', 'Tire la barre vers la poitrine', 'Coudes près du corps'],
  'souleve-de-terre': ['Barre au-dessus du milieu des pieds', 'Dos plat, pousse le sol avec les jambes', 'La barre frôle les jambes jusqu’en haut'],
  'pull-over-poulie': ['Buste légèrement penché, bras presque tendus', 'Ramène la barre jusqu’aux cuisses', 'Remonte lentement en gardant les bras fixes'],
  'shrug-halteres': ['Bras tendus le long du corps', 'Monte les épaules vers les oreilles', 'Ne roule pas les épaules'],
  hyperextensions: ['Bassin calé au bord du coussin', 'Descends dos droit', 'Remonte jusqu’à l’alignement, sans cambrer'],

  'developpe-militaire': ['Abdos et fessiers serrés', 'La barre passe devant le visage', 'Verrouille au-dessus de la tête, sans cambrer'],
  'developpe-epaules-halteres': SEATED_PRESS,
  'presse-epaules': ['Règle le siège : poignées à hauteur d’épaules', 'Dos collé au dossier', 'Pousse sans verrouiller les coudes'],
  'developpe-arnold': ['Pars paumes vers toi, haltères devant le visage', 'Tourne les poignets en montant', 'Finis paumes vers l’avant au-dessus de la tête'],
  'rowing-menton': ['Mains un peu plus serrées que les épaules', 'Monte la barre vers la poitrine, coudes hauts', 'Arrête-toi avant que ça tire dans l’épaule'],
  'elevations-laterales': LATERAL,
  'elevations-laterales-poulie': ['Poulie basse, câble devant le corps', ...LATERAL.slice(1)],
  'elevations-frontales': ['Bras presque tendus', 'Monte jusqu’à hauteur d’épaules', 'Sans balancer le buste'],
  'oiseau-halteres': ['Buste penché, dos plat', 'Ouvre les bras sur les côtés, coudes fléchis', 'Serre les omoplates en haut'],
  'pec-deck-inverse': ['Poitrine contre le dossier', 'Ouvre les bras à l’horizontale', 'Reviens lentement, sans lâcher la charge'],
  'face-pull': ['Poulie à hauteur du visage, corde', 'Tire vers le front en écartant les mains', 'Coudes hauts, serre l’arrière des épaules'],

  'curl-barre': CURL,
  'curl-ez': ['Prise sur les parties inclinées de la barre', ...CURL.slice(0, 2)],
  'curl-halteres': ['Tourne les paumes vers le haut en montant', ...CURL.slice(0, 2)],
  'curl-marteau': ['Paumes face à face, comme un marteau', ...CURL.slice(0, 2)],
  'curl-incline': ['Dos collé au banc incliné', 'Bras qui pendent derrière le buste', 'Monte sans avancer les coudes'],
  'curl-pupitre': ['Haut des bras bien à plat sur le pupitre', 'Descends presque bras tendus', 'Monte sans décoller les coudes'],
  'curl-poulie': ['Poulie basse, face à la machine', ...CURL.slice(0, 2)],
  'curl-concentre': ['Coude calé contre l’intérieur de la cuisse', 'Monte en tournant le poignet', 'Redescends jusqu’à bras tendu'],

  'dips-triceps': ['Buste droit, coudes vers l’arrière', ...DIPS.slice(1)],
  'developpe-couche-serre': ['Mains largeur d’épaules', 'Coudes près du corps en descendant', 'Pousse avec les triceps jusqu’en haut'],
  'barre-front': ['Coudes fixes, pointés vers le plafond', 'Descends la barre vers le front lentement', 'Tends les bras sans bouger les coudes'],
  'extension-poulie-corde': ['Écarte la corde en bas', ...PUSHDOWN.slice(0, 1), PUSHDOWN[2]],
  'extension-poulie-barre': PUSHDOWN,
  'extension-nuque-haltere': ['Haltère tenu à deux mains au-dessus de la tête', 'Descends derrière la nuque, coudes vers le haut', 'Tends les bras sans écarter les coudes'],
  'extension-nuque-poulie': ['Dos à la poulie, un pied devant', 'Coudes près de la tête', 'Tends les bras vers l’avant et le haut'],
  kickback: ['Main et genou en appui, dos plat', 'Haut du bras collé au corps', 'Tends l’avant-bras vers l’arrière'],

  'curl-poignets': ['Paumes vers le haut', ...WRIST.slice(1)],
  'curl-poignets-inverse': ['Paumes vers le bas', ...WRIST.slice(1)],

  squat: ['Pieds largeur d’épaules, barre sur le haut du dos', 'Descends au moins jusqu’à cuisses parallèles', 'Genoux dans l’axe des pieds, dos droit'],
  'squat-avant': ['Barre sur l’avant des épaules, coudes hauts', 'Buste bien droit', 'Descends profond en gardant les talons au sol'],
  'presse-cuisses': ['Bas du dos collé au dossier', 'Descends jusqu’à ce que les genoux forment un angle droit', 'Pousse sans verrouiller les genoux'],
  'hack-squat': ['Dos et épaules contre les appuis', 'Descends jusqu’aux cuisses parallèles', 'Pousse dans les talons'],
  'fentes-halteres': ['Grand pas, buste droit', 'Le genou arrière descend près du sol', 'Pousse sur le talon avant pour remonter'],
  'squat-bulgare': ['Pied arrière posé sur le banc', 'Descends droit, le genou avant suit le pied', 'Pousse sur le talon avant'],
  'goblet-squat': ['Charge contre la poitrine, coudes vers le bas', 'Descends entre les genoux, buste droit', 'Remonte en poussant dans les talons'],
  'montees-banc': ['Pied entier sur le banc', 'Pousse avec la jambe du haut, pas celle du bas', 'Redescends en contrôlant'],
  'leg-extension': ['Genoux alignés avec l’axe de la machine', 'Tends les jambes complètement', 'Redescends lentement'],

  'souleve-roumain': RDL,
  'souleve-roumain-halteres': RDL,
  'good-morning': ['Barre sur le haut du dos, genoux souples', 'Penche le buste en reculant les fesses', 'Remonte en gardant le dos plat'],
  'leg-curl-allonge': ['Bassin collé au banc', 'Ramène les talons vers les fesses', 'Redescends lentement'],
  'leg-curl-assis': ['Cuisses bien calées sous l’appui', 'Tire les talons sous le siège', 'Reviens lentement jambes tendues'],
  'nordic-curl': ['Chevilles bien calées', 'Descends le plus lentement possible, corps droit', 'Rattrape-toi avec les mains, puis repousse'],

  'hip-thrust': HIP_THRUST,
  'hip-thrust-machine': HIP_THRUST,
  'kettlebell-swing': ['Le mouvement vient des hanches, pas des bras', 'Pousse les hanches d’un coup sec', 'Bras détendus, kettlebell à hauteur d’épaules'],
  abducteurs: ['Dos collé au dossier', 'Écarte les genoux en contrôlant', 'Reviens lentement sans laisser claquer'],
  'extension-hanche-poulie': ['Câble à la cheville, mains en appui', 'Tends la jambe vers l’arrière', 'Sans cambrer le bas du dos'],

  'mollets-debout': ['Avant du pied sur la marche', 'Descends le talon au maximum', 'Monte le plus haut possible, une seconde en haut'],
  'mollets-assis': ['Genoux calés sous l’appui', 'Talons le plus bas possible', 'Monte sur la pointe des pieds'],
  'mollets-presse': ['Jambes presque tendues', 'Seules les chevilles bougent', 'Amplitude complète, sans rebond'],

  crunch: ['Pieds au sol, genoux pliés', 'Enroule le haut du dos, le bas reste au sol', 'Expire en montant'],
  'crunch-poulie': ['À genoux, corde derrière la tête', 'Enroule le buste vers le sol', 'Les hanches ne bougent pas'],
  'releve-jambes': ['Suspendu bras tendus, sans balancer', 'Monte les jambes jusqu’à l’horizontale', 'Redescends lentement'],
  'releve-genoux-chaise': ['Dos collé au dossier', 'Monte les genoux vers la poitrine', 'Redescends sans élan'],
  'roue-abdos': ['À genoux, abdos serrés', 'Roule vers l’avant dos droit', 'Reviens en tirant avec les abdos'],
  'pompes-diamant': ['Mains rapprochées sous la poitrine, pouces et index en losange', 'Coudes le long du corps en descendant', 'Corps gainé du début à la fin'],
  'pull-over-haltere': ['Haltère tenu à deux mains au-dessus de la poitrine', 'Descends derrière la tête bras presque tendus', 'Remonte sans cambrer le bas du dos'],
  'souleve-de-terre-sumo': ['Pieds très écartés, pointes vers l’extérieur', 'Mains entre les jambes, dos plat', 'Pousse les genoux vers l’extérieur en montant'],
  'rowing-inverse': ['Sous une barre à hauteur de taille, corps gainé', 'Tire la poitrine vers la barre', 'Redescends bras tendus sans casser les hanches'],
  'dips-banc': ['Mains sur le bord du banc, derrière toi', 'Descends jusqu’à ce que les bras forment un angle droit', 'Dos près du banc, épaules basses'],
  'fentes-arriere': ['Recule d’un grand pas, buste droit', 'Le genou arrière descend près du sol', 'Pousse sur le talon avant pour revenir'],
  'fentes-marchees': ['Avance d’un grand pas à chaque répétition', 'Le genou arrière descend près du sol', 'Garde le buste droit et le regard devant'],
  'squat-sumo': ['Pieds très écartés, pointes vers l’extérieur', 'Charge tenue bras tendus entre les jambes', 'Genoux dans l’axe des pieds en descendant'],
  'pont-fessier': ['Allongé, pieds à plat près des fesses', 'Monte les hanches en serrant les fessiers', 'Une seconde en haut, sans cambrer'],
  adducteurs: ['Dos collé au dossier', 'Serre les genoux en contrôlant', 'Reviens lentement sans laisser claquer'],
  planche: ['Avant-bras au sol, coudes sous les épaules', 'Corps droit des talons à la tête', 'Serre abdos et fessiers, respire normalement'],
  'crunch-inverse': ['Allongé, bras le long du corps', 'Ramène les genoux vers la poitrine en décollant le bassin', 'Redescends lentement'],
  'releve-jambes-sol': ['Allongé, bas du dos collé au sol', 'Monte les jambes tendues jusqu’à la verticale', 'Redescends lentement sans toucher le sol'],
  'rotation-russe': ['Buste incliné en arrière, dos droit', 'Tourne les épaules d’un côté à l’autre', 'Pieds au sol ou levés pour plus de difficulté'],
};
