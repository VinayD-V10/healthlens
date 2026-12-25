import { SEED_CATEGORIES } from '../db/seed-data/categories.ts';
import { SEED_SYMPTOMS } from '../db/seed-data/symptoms.ts';
import { SEED_DISEASES } from '../db/seed-data/diseases.ts';
import { EXTRA_CATEGORIES, EXTRA_SYMPTOMS } from '../db/seed-data/extra.ts';
import { PART1 } from '../db/seed-data/more/part1.ts';
import { PART2 } from '../db/seed-data/more/part2.ts';
import { PART3 } from '../db/seed-data/more/part3.ts';

/** Raise this number whenever library content is added, so existing databases load the new guides. */
export const LIBRARY_VERSION = 2;
export const LIBRARY_DATE = '2026-12-25';

const EXTENDED = [...PART1, ...PART2, ...PART3];

export const ALL_CATEGORIES = [...SEED_CATEGORIES, ...EXTRA_CATEGORIES];
export const ALL_SYMPTOMS = [...SEED_SYMPTOMS, ...EXTRA_SYMPTOMS];
export const ALL_DISEASES = [
  ...SEED_DISEASES.map((d) => ({ ...d, updatedAt: '2026-12-01' })),
  ...EXTENDED.map((d) => ({ ...d, updatedAt: LIBRARY_DATE })),
];

const STARTER_AKA: Record<string, string> = {
  'high-blood-pressure': 'high BP, BP, hypertension, blood pressure, uccha raktchap, bp badhna',
  'coronary-artery-disease': 'angina, heart disease, blocked arteries, heart blockage, dil ki bimari, CAD',
  stroke: 'brain attack, lakwa, paralysis attack, brain stroke, TIA, mini stroke',
  'heart-failure': 'weak heart, congestive heart failure, CHF, dil kamzor',
  asthma: 'dama, asthama, wheezing, inhaler, saans ki bimari',
  copd: 'emphysema, chronic bronchitis, smoker cough',
  pneumonia: 'lung infection, chest infection, nimonia',
  'common-cold': 'cold, zukam, sardi, jukam, sardi zukam, viral cold',
  dengue: 'dengu, platelet low fever, breakbone fever, haddi tod bukhar',
  malaria: 'maleria, mosquito fever',
  typhoid: 'enteric fever, tyfoid, miyadi bukhar, widal',
  tuberculosis: 'TB, tapedik, kshay rog, T.B.',
  influenza: 'flu, viral fever, seasonal flu, viral, swine flu, H1N1',
  'urinary-tract-infection': 'UTI, urine infection, bladder infection, cystitis, peshab infection',
  migraine: 'adhkapari, aadha sir dard, one sided headache',
  depression: 'sadness, low mood, udasi, avsaad',
  'anxiety-disorder': 'anxiety, stress, tension, ghabrahat, GAD, overthinking',
  epilepsy: 'mirgi, fits, seizure disorder, daura',
  'type-2-diabetes': 'sugar, diabetes, madhumeh, high sugar, blood sugar, HbA1c, sugar ki bimari',
  anemia: 'anaemia, low haemoglobin, low hemoglobin, khoon ki kami, iron deficiency, low iron',
  hypothyroidism: 'thyroid, low thyroid, high TSH, hashimoto',
  eczema: 'atopic dermatitis, itchy dry skin, chajan',
  psoriasis: 'scaly skin, chambal rog',
  'allergic-rhinitis': 'dust allergy, hay fever, nose allergy, pollen allergy, dhool allergy, naak ki allergy, allergy',
  'acid-reflux-gerd': 'acidity, heartburn, acid reflux, GERD, khatti dakar, seene mein jalan',
  gastroenteritis: 'food poisoning, stomach flu, stomach infection, loose motion, pet kharab',
  'irritable-bowel-syndrome': 'IBS, sensitive stomach',
  osteoarthritis: 'arthritis, knee arthritis, gathiya, ghutne ka dard, knee pain, joint wear',
  'rheumatoid-arthritis': 'RA, arthritis, gathiya, swollen finger joints',
  osteoporosis: 'weak bones, thin bones, haddi kamzor',
  'low-back-pain': 'back pain, kamar dard, backache, lumbago',
};

export const AKA_BY_SLUG: Record<string, string> = {
  ...STARTER_AKA,
  ...Object.fromEntries(EXTENDED.map((d) => [d.slug, d.aka])),
};

/** Everyday conditions, used to put likely answers above rare ones. Emergencies are flagged separately. */
export const COMMON_SLUGS = new Set([
  ...SEED_DISEASES.map((d) => d.slug),
  ...('tension-headache gastritis-indigestion constipation-chronic sinusitis sore-throat-tonsillitis conjunctivitis ringworm acne urticaria ' +
    'chickenpox ear-infection tooth-decay-gum-disease vertigo-bppv cervical-spondylosis sciatica kidney-stones vaginal-infection dysmenorrhoea pcos ' +
    'piles-haemorrhoids covid-19 acute-bronchitis insomnia chikungunya sprain-strain mouth-ulcers-aphthous low-blood-pressure heart-attack appendicitis ' +
    'vitamin-b12-deficiency vitamin-d-deficiency gout childhood-diarrhoea fever-in-children panic-disorder nosebleed-epistaxis hair-loss-alopecia ' +
    'heavy-menstrual-bleeding scabies laryngitis refractive-error').split(' '),
]);
