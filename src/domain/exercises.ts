import type { Equipment, Exercise, Muscle } from './types';

export const MUSCLE_LABEL: Record<Muscle, string> = {
  pectoraux: 'Pectoraux',
  dos: 'Dos',
  epaules: 'Épaules',
  biceps: 'Biceps',
  triceps: 'Triceps',
  'avant-bras': 'Avant-bras',
  quadriceps: 'Quadriceps',
  ischios: 'Ischio-jambiers',
  fessiers: 'Fessiers',
  mollets: 'Mollets',
  abdos: 'Abdos',
};

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  barre: 'Barre',
  halteres: 'Haltères',
  machine: 'Machine',
  poulie: 'Poulie',
  'poids-du-corps': 'Poids du corps',
  kettlebell: 'Kettlebell',
};

type Row = [id: string, name: string, muscle: Muscle, equipment: Equipment, compound: boolean];

const ROWS: Row[] = [
  // Pectoraux
  ['developpe-couche-barre', 'Développé couché (barre)', 'pectoraux', 'barre', true],
  ['developpe-couche-halteres', 'Développé couché (haltères)', 'pectoraux', 'halteres', true],
  ['developpe-incline-barre', 'Développé incliné (barre)', 'pectoraux', 'barre', true],
  ['developpe-incline-halteres', 'Développé incliné (haltères)', 'pectoraux', 'halteres', true],
  ['developpe-decline', 'Développé décliné (barre)', 'pectoraux', 'barre', true],
  ['dips-pectoraux', 'Dips (buste penché)', 'pectoraux', 'poids-du-corps', true],
  ['pompes', 'Pompes', 'pectoraux', 'poids-du-corps', true],
  ['presse-pectoraux', 'Presse à pectoraux (machine)', 'pectoraux', 'machine', true],
  ['ecarte-halteres', 'Écarté couché (haltères)', 'pectoraux', 'halteres', false],
  ['ecarte-poulie', 'Écarté à la poulie (vis-à-vis)', 'pectoraux', 'poulie', false],
  ['pec-deck', 'Pec deck (butterfly)', 'pectoraux', 'machine', false],
  ['pompes-diamant', 'Pompes diamant', 'triceps', 'poids-du-corps', true],
  ['pull-over-haltere', 'Pull-over (haltère)', 'pectoraux', 'halteres', false],
  // Dos
  ['tractions', 'Tractions pronation', 'dos', 'poids-du-corps', true],
  ['tractions-supination', 'Tractions supination', 'dos', 'poids-du-corps', true],
  ['tirage-vertical', 'Tirage vertical (poulie haute)', 'dos', 'poulie', true],
  ['tirage-vertical-serre', 'Tirage vertical prise serrée', 'dos', 'poulie', true],
  ['rowing-barre', 'Rowing barre', 'dos', 'barre', true],
  ['rowing-haltere', 'Rowing haltère un bras', 'dos', 'halteres', true],
  ['tirage-horizontal', 'Tirage horizontal (poulie basse)', 'dos', 'poulie', true],
  ['rowing-machine', 'Rowing assis (machine)', 'dos', 'machine', true],
  ['rowing-t-bar', 'Rowing T-bar', 'dos', 'barre', true],
  ['souleve-de-terre', 'Soulevé de terre (barre)', 'dos', 'barre', true],
  ['souleve-de-terre-sumo', 'Soulevé de terre sumo (barre)', 'dos', 'barre', true],
  ['rowing-inverse', 'Rowing inversé', 'dos', 'poids-du-corps', true],
  ['pull-over-poulie', 'Pull-over à la poulie', 'dos', 'poulie', false],
  ['shrug-halteres', 'Shrugs (haltères)', 'dos', 'halteres', false],
  ['hyperextensions', 'Extensions lombaires', 'dos', 'poids-du-corps', false],
  // Épaules
  ['developpe-militaire', 'Développé militaire (barre)', 'epaules', 'barre', true],
  ['developpe-epaules-halteres', 'Développé épaules assis (haltères)', 'epaules', 'halteres', true],
  ['presse-epaules', 'Presse à épaules (machine)', 'epaules', 'machine', true],
  ['developpe-arnold', 'Développé Arnold', 'epaules', 'halteres', true],
  ['rowing-menton', 'Rowing menton (barre)', 'epaules', 'barre', true],
  ['elevations-laterales', 'Élévations latérales (haltères)', 'epaules', 'halteres', false],
  ['elevations-laterales-poulie', 'Élévations latérales à la poulie', 'epaules', 'poulie', false],
  ['elevations-frontales', 'Élévations frontales (haltères)', 'epaules', 'halteres', false],
  ['oiseau-halteres', 'Oiseau (haltères)', 'epaules', 'halteres', false],
  ['pec-deck-inverse', 'Pec deck inversé', 'epaules', 'machine', false],
  ['face-pull', 'Face pull (poulie)', 'epaules', 'poulie', false],
  // Biceps
  ['curl-barre', 'Curl barre', 'biceps', 'barre', false],
  ['curl-ez', 'Curl barre EZ', 'biceps', 'barre', false],
  ['curl-halteres', 'Curl haltères', 'biceps', 'halteres', false],
  ['curl-marteau', 'Curl marteau', 'biceps', 'halteres', false],
  ['curl-incline', 'Curl incliné (haltères)', 'biceps', 'halteres', false],
  ['curl-pupitre', 'Curl au pupitre (machine)', 'biceps', 'machine', false],
  ['curl-poulie', 'Curl à la poulie', 'biceps', 'poulie', false],
  ['curl-concentre', 'Curl concentré', 'biceps', 'halteres', false],
  // Triceps
  ['dips-triceps', 'Dips (buste droit)', 'triceps', 'poids-du-corps', true],
  ['developpe-couche-serre', 'Développé couché prise serrée', 'triceps', 'barre', true],
  ['barre-front', 'Barre au front', 'triceps', 'barre', false],
  ['extension-poulie-corde', 'Extension triceps à la poulie (corde)', 'triceps', 'poulie', false],
  ['extension-poulie-barre', 'Extension triceps à la poulie (barre)', 'triceps', 'poulie', false],
  ['extension-nuque-haltere', 'Extension nuque (haltère)', 'triceps', 'halteres', false],
  ['extension-nuque-poulie', 'Extension au-dessus de la tête (poulie)', 'triceps', 'poulie', false],
  ['kickback', 'Kickback (haltère)', 'triceps', 'halteres', false],
  ['dips-banc', 'Dips sur banc', 'triceps', 'poids-du-corps', true],
  // Avant-bras
  ['curl-poignets', 'Curl poignets (barre)', 'avant-bras', 'barre', false],
  ['curl-poignets-inverse', 'Curl poignets inversé (barre)', 'avant-bras', 'barre', false],
  // Quadriceps
  ['squat', 'Squat (barre)', 'quadriceps', 'barre', true],
  ['squat-avant', 'Squat avant (barre)', 'quadriceps', 'barre', true],
  ['presse-cuisses', 'Presse à cuisses', 'quadriceps', 'machine', true],
  ['hack-squat', 'Hack squat (machine)', 'quadriceps', 'machine', true],
  ['fentes-halteres', 'Fentes (haltères)', 'quadriceps', 'halteres', true],
  ['squat-bulgare', 'Squat bulgare (haltères)', 'quadriceps', 'halteres', true],
  ['goblet-squat', 'Goblet squat (kettlebell)', 'quadriceps', 'kettlebell', true],
  ['montees-banc', 'Montées sur banc (haltères)', 'quadriceps', 'halteres', true],
  ['leg-extension', 'Leg extension (machine)', 'quadriceps', 'machine', false],
  ['fentes-arriere', 'Fentes arrière (haltères)', 'quadriceps', 'halteres', true],
  ['fentes-marchees', 'Fentes marchées (haltères)', 'quadriceps', 'halteres', true],
  ['squat-sumo', 'Squat sumo (kettlebell)', 'quadriceps', 'kettlebell', true],
  // Ischio-jambiers
  ['souleve-roumain', 'Soulevé de terre roumain (barre)', 'ischios', 'barre', true],
  ['souleve-roumain-halteres', 'Soulevé de terre roumain (haltères)', 'ischios', 'halteres', true],
  ['good-morning', 'Good morning (barre)', 'ischios', 'barre', true],
  ['leg-curl-allonge', 'Leg curl allongé (machine)', 'ischios', 'machine', false],
  ['leg-curl-assis', 'Leg curl assis (machine)', 'ischios', 'machine', false],
  ['nordic-curl', 'Nordic curl', 'ischios', 'poids-du-corps', false],
  // Fessiers
  ['hip-thrust', 'Hip thrust (barre)', 'fessiers', 'barre', true],
  ['hip-thrust-machine', 'Hip thrust (machine)', 'fessiers', 'machine', true],
  ['kettlebell-swing', 'Kettlebell swing', 'fessiers', 'kettlebell', true],
  ['abducteurs', 'Abducteurs (machine)', 'fessiers', 'machine', false],
  ['extension-hanche-poulie', 'Extension de hanche à la poulie', 'fessiers', 'poulie', false],
  ['pont-fessier', 'Pont fessier', 'fessiers', 'poids-du-corps', false],
  ['adducteurs', 'Adducteurs (machine)', 'fessiers', 'machine', false],
  // Mollets
  ['mollets-debout', 'Mollets debout (machine)', 'mollets', 'machine', false],
  ['mollets-assis', 'Mollets assis (machine)', 'mollets', 'machine', false],
  ['mollets-presse', 'Mollets à la presse', 'mollets', 'machine', false],
  // Abdos
  ['crunch', 'Crunch', 'abdos', 'poids-du-corps', false],
  ['crunch-poulie', 'Crunch à la poulie', 'abdos', 'poulie', false],
  ['releve-jambes', 'Relevé de jambes suspendu', 'abdos', 'poids-du-corps', false],
  ['releve-genoux-chaise', 'Relevé de genoux (chaise romaine)', 'abdos', 'poids-du-corps', false],
  ['roue-abdos', 'Roue abdominale', 'abdos', 'poids-du-corps', false],
  ['rotation-russe', 'Rotation russe', 'abdos', 'poids-du-corps', false],
  ['planche', 'Planche (gainage)', 'abdos', 'poids-du-corps', false],
  ['crunch-inverse', 'Crunch inversé', 'abdos', 'poids-du-corps', false],
  ['releve-jambes-sol', 'Relevé de jambes au sol', 'abdos', 'poids-du-corps', false],
];

export const EXERCISES: Exercise[] = ROWS.map(([id, name, muscle, equipment, compound]) => ({ id, name, muscle, equipment, compound }));

const BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));

export function findExercise(id: string, custom: Exercise[] = []): Exercise | undefined {
  return BY_ID.get(id) ?? custom.find((e) => e.id === id);
}

const ACCENTS: Record<string, string> = {
  à: 'a', â: 'a', ä: 'a', á: 'a', ç: 'c', é: 'e', è: 'e', ê: 'e', ë: 'e', î: 'i', ï: 'i', í: 'i',
  ô: 'o', ö: 'o', ó: 'o', ù: 'u', û: 'u', ü: 'u', ú: 'u', ÿ: 'y', ñ: 'n', œ: 'oe', æ: 'ae',
};

/** Recherche sans accents ni majuscules (sans dépendre de String.normalize). */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[àâäáçéèêëîïíôöóùûüúÿñœæ]/g, (ch) => ACCENTS[ch] ?? ch)
    .trim();
}
