export interface SeedCategory {
  slug: string;
  name: string;
  description: string;
  iconName: string;
  colorTheme: string;
}

export const SEED_CATEGORIES: SeedCategory[] = [
  {
    slug: 'heart-circulation',
    name: 'Heart & Circulation',
    description: 'Blood pressure, heart disease, stroke and how blood moves around the body.',
    iconName: 'Heart',
    colorTheme: 'rose',
  },
  {
    slug: 'lungs-breathing',
    name: 'Lungs & Breathing',
    description: 'Asthma, COPD, chest infections and everyday breathing problems.',
    iconName: 'Wind',
    colorTheme: 'sky',
  },
  {
    slug: 'infections-fevers',
    name: 'Infections & Fevers',
    description: 'Dengue, malaria, typhoid, TB, flu and other infections caused by germs.',
    iconName: 'ShieldAlert',
    colorTheme: 'amber',
  },
  {
    slug: 'brain-mental-health',
    name: 'Brain & Mental Health',
    description: 'Migraine, epilepsy, depression, anxiety and emotional wellbeing.',
    iconName: 'Brain',
    colorTheme: 'indigo',
  },
  {
    slug: 'diabetes-hormones-blood',
    name: 'Diabetes, Hormones & Blood',
    description: 'Blood sugar, thyroid, anaemia and how the body uses energy.',
    iconName: 'Apple',
    colorTheme: 'emerald',
  },
  {
    slug: 'skin-allergies',
    name: 'Skin & Allergies',
    description: 'Eczema, psoriasis, hay fever and other skin and allergy conditions.',
    iconName: 'Sparkles',
    colorTheme: 'cyan',
  },
  {
    slug: 'digestive-health',
    name: 'Digestive Health',
    description: 'Acid reflux, stomach bugs, IBS and keeping your gut healthy.',
    iconName: 'Leaf',
    colorTheme: 'lime',
  },
  {
    slug: 'bones-joints-muscles',
    name: 'Bones, Joints & Muscles',
    description: 'Arthritis, osteoporosis, back pain and staying mobile.',
    iconName: 'Activity',
    colorTheme: 'teal',
  },
];
