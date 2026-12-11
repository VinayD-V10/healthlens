const IMG = {
  hero: '/src/assets/images/hero_health_portal_1796463096094.jpg',
  library: '/src/assets/images/education_clinical_library_1796463096505.jpg',
  movement: '/src/assets/images/prevention_movement_1796463095801.jpg',
  nutrition: '/src/assets/images/prevention_nutrition_1796463096606.jpg',
  sleep: '/src/assets/images/prevention_sleep_rest_1796463096990.jpg',
};

export const SEED_PREVENTION_TIPS = [
  {
    slug: 'colourful-plate',
    topic: 'Healthy Eating',
    title: 'Build a colourful, balanced plate',
    summary: 'Half your plate vegetables and fruit, a quarter whole grains, a quarter protein — simple and powerful.',
    details: 'A balanced plate lowers your risk of heart disease, diabetes and some cancers. You do not need special foods — dal, sabzi, roti, curd and seasonal fruit already make a great base.',
    actionSteps: ['Fill half your plate with vegetables', 'Choose whole grains like brown rice, millets or whole-wheat roti', 'Add a protein: dal, beans, eggs, fish or paneer', 'Swap sugary drinks for water or buttermilk', 'Keep salt under one teaspoon a day'],
    seasonTag: 'Year-round',
    imageUrl: IMG.nutrition,
    isDailyHighlight: true,
  },
  {
    slug: 'move-150-minutes',
    topic: 'Daily Exercise',
    title: '150 minutes of movement a week',
    summary: 'Brisk walking for 30 minutes, five days a week, protects your heart, mood and blood sugar.',
    details: 'Any movement counts — walking, cycling, yoga, dancing or climbing stairs. Add muscle-strengthening activity twice a week. If you sit a lot, stand up and move every 30–45 minutes.',
    actionSteps: ['Walk briskly for 30 minutes on 5 days', 'Take the stairs instead of the lift', 'Do squats or push-ups twice a week', 'Stretch for 5 minutes after waking'],
    seasonTag: 'Year-round',
    imageUrl: IMG.movement,
    isDailyHighlight: false,
  },
  {
    slug: 'handwashing-20-seconds',
    topic: 'Personal Hygiene',
    title: 'Wash hands for 20 seconds',
    summary: 'Handwashing with soap is one of the cheapest, most effective ways to stop diarrhoea and chest infections.',
    details: 'Germs spread easily from hands to the mouth, eyes and food. Washing with soap and water for at least 20 seconds removes most of them.',
    actionSteps: ['Wash before cooking and eating', 'Wash after using the toilet or changing nappies', 'Scrub backs of hands, between fingers and under nails', 'Use hand sanitiser (60%+ alcohol) when soap is not available'],
    seasonTag: 'Year-round',
    imageUrl: null,
    isDailyHighlight: false,
  },
  {
    slug: 'sleep-7-to-9-hours',
    topic: 'Proper Sleep',
    title: 'Protect 7–9 hours of sleep',
    summary: 'Good sleep strengthens immunity, mood and memory, and helps control weight and blood pressure.',
    details: 'Adults need 7–9 hours of sleep. A regular routine and a calm, dark bedroom make a big difference.',
    actionSteps: ['Go to bed and wake at the same time daily', 'Avoid screens 1 hour before bed', 'Keep the bedroom dark, quiet and cool', 'Avoid tea, coffee and heavy meals late in the evening'],
    seasonTag: 'Year-round',
    imageUrl: IMG.sleep,
    isDailyHighlight: false,
  },
  {
    slug: 'vaccines-at-every-age',
    topic: 'Vaccination Awareness',
    title: 'Vaccines are for every age',
    summary: 'Vaccines protect children, adults and older people from serious infections like measles, flu and pneumonia.',
    details: 'Follow your national immunisation schedule for children. Adults may need tetanus boosters, yearly flu shots, hepatitis B, HPV and pneumococcal vaccines depending on age and health.',
    actionSteps: ['Keep a vaccination card for every family member', 'Check your child’s schedule with a health worker', 'Ask your doctor about flu and pneumococcal vaccines after 60', 'Get a tetanus booster every 10 years'],
    seasonTag: 'Year-round',
    imageUrl: null,
    isDailyHighlight: false,
  },
  {
    slug: 'know-your-numbers',
    topic: 'Disease Prevention',
    title: 'Know your numbers',
    summary: 'Regular checks of blood pressure, blood sugar and cholesterol catch silent problems early.',
    details: 'High blood pressure, diabetes and high cholesterol often cause no symptoms until they do damage. Simple tests can find them early, when they are easiest to manage.',
    actionSteps: ['Check blood pressure at least once a year', 'Test fasting sugar or HbA1c every 1–3 years after 30', 'Check cholesterol every 5 years (more often if at risk)', 'Measure your waist — aim below 90 cm (men) or 80 cm (women)'],
    seasonTag: 'Year-round',
    imageUrl: IMG.library,
    isDailyHighlight: false,
  },
  {
    slug: 'monsoon-mosquito-safety',
    topic: 'Seasonal Health',
    title: 'Monsoon mosquito safety',
    summary: 'Dengue and malaria rise during the rains. Stop mosquitoes breeding around your home.',
    details: 'Aedes mosquitoes (dengue) breed in clean water in coolers, pots and tyres and bite in the daytime. Anopheles (malaria) bite at night.',
    actionSteps: ['Empty and scrub water containers every week', 'Cover water tanks and buckets', 'Use repellents and full-sleeve clothes', 'Sleep under a mosquito net', 'See a doctor early for any fever'],
    seasonTag: 'Monsoon',
    imageUrl: null,
    isDailyHighlight: false,
  },
  {
    slug: 'beat-the-heat',
    topic: 'Seasonal Health',
    title: 'Beat the summer heat',
    summary: 'Heat exhaustion and heatstroke are preventable with water, shade and timing.',
    details: 'Older people, children, outdoor workers and people with long-term illnesses are most at risk in heatwaves.',
    actionSteps: ['Drink water regularly, even if not thirsty', 'Avoid going out between 12 pm and 4 pm', 'Wear light, loose cotton clothes and a hat', 'Never leave children or pets in parked vehicles'],
    seasonTag: 'Summer',
    imageUrl: null,
    isDailyHighlight: false,
  },
  {
    slug: 'tobacco-free-life',
    topic: 'Healthy Lifestyle',
    title: 'Choose a tobacco-free life',
    summary: 'Quitting smoking or chewing tobacco at any age adds years to life and cuts heart, lung and cancer risk.',
    details: 'Within a year of quitting, heart attack risk drops sharply. Support, nicotine replacement and quit-lines double your chances of success.',
    actionSteps: ['Set a quit date and tell friends', 'Remove tobacco products from home', 'Ask a doctor about nicotine replacement', 'Call your national quit-line for support'],
    seasonTag: 'Year-round',
    imageUrl: null,
    isDailyHighlight: false,
  },
  {
    slug: 'mind-your-mind',
    topic: 'Healthy Lifestyle',
    title: 'Look after your mental health',
    summary: 'Small daily habits — connection, movement and rest — protect your emotional wellbeing.',
    details: 'Mental health is as important as physical health. Talking about how you feel is a strength, not a weakness.',
    actionSteps: ['Talk to someone you trust each day', 'Spend time outdoors', 'Limit doom-scrolling and news overload', 'Reach out for help if low mood lasts 2 weeks'],
    seasonTag: 'Year-round',
    imageUrl: null,
    isDailyHighlight: false,
  },
];

export const SEED_ARTICLES = [
  {
    slug: 'understanding-blood-pressure-numbers',
    category: 'heart-circulation',
    title: 'Understanding your blood pressure numbers',
    summary: 'What 120/80 really means, how to measure at home, and when a reading should worry you.',
    readTimeMinutes: 5,
    imageUrl: IMG.library,
    isFeatured: true,
    publishedAt: '2026-11-28',
    content: `Blood pressure is written as two numbers. The top number (systolic) is the pressure when your heart beats. The bottom number (diastolic) is the pressure when your heart rests between beats.

A reading below 120/80 mmHg is considered healthy. Readings between 120/80 and 139/89 are raised and worth watching. A reading of 140/90 or higher on repeated checks usually means high blood pressure.

Measuring at home: sit quietly for 5 minutes with your back supported and feet flat. Rest your arm at heart level. Take two readings one minute apart, in the morning and evening, for a week. Write them down and share them with your doctor.

Why it matters: high blood pressure rarely causes symptoms, but over the years it strains the heart, brain, kidneys and eyes. Lowering it — even by a little — reduces the risk of stroke and heart attack.

What helps: less salt, more fruit and vegetables, regular activity, limiting alcohol, not smoking, and taking prescribed medicines every day. If you ever see a reading of 180/120 or higher with chest pain, breathlessness, weakness or confusion, call emergency services.`,
  },
  {
    slug: 'recognise-a-stroke-be-fast',
    category: 'heart-circulation',
    title: 'Recognise a stroke with BE FAST',
    summary: 'Five quick checks that could save a life — and why every minute matters.',
    readTimeMinutes: 3,
    imageUrl: null,
    isFeatured: false,
    publishedAt: '2026-11-21',
    content: `During a stroke, brain cells start to die within minutes. Fast treatment can limit damage, so knowing the signs is vital.

B — Balance: sudden loss of balance or coordination.
E — Eyes: sudden loss of vision or double vision.
F — Face: is one side of the face drooping? Ask them to smile.
A — Arms: can they raise both arms and keep them up?
S — Speech: is speech slurred or strange?
T — Time: call emergency services immediately. Note the time symptoms started.

Do not wait to see if symptoms pass. Even if they go away (a mini-stroke or TIA), it is a warning that a bigger stroke may follow. Do not give the person food, drink or medicine while waiting for help.`,
  },
  {
    slug: 'living-well-with-asthma',
    category: 'lungs-breathing',
    title: 'Living well with asthma',
    summary: 'Inhaler tips, trigger control and an action plan to keep breathing easy.',
    readTimeMinutes: 6,
    imageUrl: null,
    isFeatured: false,
    publishedAt: '2026-11-15',
    content: `Asthma is very common and, with the right care, very controllable. The key is reducing airway inflammation every day — not just treating attacks.

Preventer vs reliever: your preventer inhaler (often brown, orange or purple) calms swelling in your airways over time. Use it every day, even when you feel well. Your reliever (often blue) opens the airways quickly during symptoms.

Technique matters: many people do not get the full dose because of poor technique. Using a spacer with a metered-dose inhaler helps more medicine reach the lungs. Ask a nurse or pharmacist to check your technique.

Know your triggers: dust, smoke, incense, pollen, cold air, strong smells and colds are common triggers. Keeping a diary can help you spot patterns.

Have a written action plan: it tells you what to do when symptoms get worse and when to get emergency help. If your reliever is not helping, you are too breathless to speak, or your lips turn blue, call emergency services.`,
  },
  {
    slug: 'dengue-season-protect-your-family',
    category: 'infections-fevers',
    title: 'Dengue season: protect your family',
    summary: 'How to stop mosquitoes breeding at home and spot dengue danger signs early.',
    readTimeMinutes: 5,
    imageUrl: null,
    isFeatured: true,
    publishedAt: '2026-11-10',
    content: `Dengue cases rise during and after the monsoon. The Aedes mosquito breeds in small amounts of clean, still water and bites mainly during the day.

Stop the breeding: once a week, empty and scrub coolers, flower pots, buckets, old tyres and pet bowls. Cover water tanks. Check rooftops and balconies for collected rain water.

Avoid bites: use repellents, wear long sleeves, and fit screens on windows. Children and older people should rest under nets during the day if mosquitoes are common.

Know the danger signs: most people recover from dengue in a week. But when the fever drops (days 3 to 7), watch for severe belly pain, repeated vomiting, bleeding gums or nose, black stools, extreme tiredness or restlessness. These need urgent hospital care.

For fever, use paracetamol and plenty of fluids. Avoid ibuprofen and aspirin, which can worsen bleeding.`,
  },
  {
    slug: 'prediabetes-what-to-know',
    category: 'diabetes-hormones-blood',
    title: 'Prediabetes: your chance to turn things around',
    summary: 'Higher-than-normal blood sugar is a warning — and often reversible with small changes.',
    readTimeMinutes: 4,
    imageUrl: IMG.nutrition,
    isFeatured: true,
    publishedAt: '2026-11-05',
    content: `Prediabetes means your blood sugar is higher than normal but not yet in the diabetes range. It usually has no symptoms — a blood test is the only way to know.

Typical ranges: a fasting blood sugar of 100–125 mg/dL, or an HbA1c of 5.7–6.4%, suggests prediabetes. Your doctor will confirm with repeat tests.

The good news: research shows that losing 5–7% of body weight and walking 150 minutes a week can cut the chance of developing type 2 diabetes by more than half.

Practical swaps: choose millets and whole grains over refined flour and white rice, add more vegetables and dal to each meal, swap sugary drinks for water, and cut down on fried snacks.

Re-test as advised by your doctor, usually every year.`,
  },
  {
    slug: 'mental-health-first-steps',
    category: 'brain-mental-health',
    title: 'Mental health: first steps when you are struggling',
    summary: 'How to notice when stress becomes something more, and where to start getting help.',
    readTimeMinutes: 5,
    imageUrl: IMG.sleep,
    isFeatured: false,
    publishedAt: '2026-10-30',
    content: `Everyone has difficult days. But if low mood, worry or feeling numb lasts more than two weeks, or starts affecting sleep, work, studies or relationships, it is worth reaching out.

Start small: tell one person you trust how you are feeling. Keep a basic routine — regular meals, sleep and a short walk outdoors each day.

Speak to a professional: a doctor, counsellor or psychologist can help you understand what is happening. Talking therapies such as CBT are effective for depression and anxiety, and medicines can help too.

If you ever have thoughts of harming yourself, contact your local emergency number or a crisis helpline right away. You do not have to go through it alone.`,
  },
  {
    slug: 'antibiotics-when-they-help',
    category: 'infections-fevers',
    title: 'Antibiotics: when they help and when they do not',
    summary: 'Antibiotics kill bacteria, not viruses. Using them wisely keeps them working for everyone.',
    readTimeMinutes: 4,
    imageUrl: null,
    isFeatured: false,
    publishedAt: '2026-10-22',
    content: `Antibiotics are powerful medicines that treat bacterial infections such as typhoid, some pneumonias and UTIs. They do not work against viruses that cause colds, most sore throats and flu.

Taking antibiotics when they are not needed can cause side effects and helps bacteria become resistant. Resistant infections are harder — sometimes impossible — to treat.

Use them wisely: only take antibiotics prescribed for you, take the full course exactly as directed, never share leftovers, and do not pressure your doctor for antibiotics for a cold.`,
  },
  {
    slug: 'healthy-gut-habits',
    category: 'digestive-health',
    title: 'Five habits for a happier gut',
    summary: 'Fibre, fluids, movement and calm meals — simple ways to support digestion.',
    readTimeMinutes: 4,
    imageUrl: null,
    isFeatured: false,
    publishedAt: '2026-10-15',
    content: `1. Eat more fibre: vegetables, fruit, whole grains, pulses and seeds feed healthy gut bacteria and prevent constipation.

2. Drink enough water: fibre works best with fluids.

3. Include fermented foods: curd, buttermilk and traditional fermented foods can support gut health.

4. Move every day: walking helps food move through the gut.

5. Eat slowly and on time: rushing meals and late dinners can worsen bloating and acid reflux.

See a doctor if you notice blood in your stool, unexplained weight loss, or a change in bowel habits lasting more than a few weeks.`,
  },
];

export const SEED_RESOURCES = [
  // Guides
  { type: 'guide', categoryName: 'First Aid', title: 'Basic first aid for burns', description: 'What to do in the first minutes after a burn.', content: 'Cool the burn under cool running water for 20 minutes. Remove tight items like rings. Cover loosely with cling film or a clean cloth. Do not apply ice, butter, toothpaste or oil. Get urgent care for large, deep, or facial burns, burns in children, or electrical and chemical burns.', externalUrl: 'https://www.nhs.uk/conditions/burns-and-scalds/', durationLabel: null, sourceOrg: 'NHS' },
  { type: 'guide', categoryName: 'Hydration', title: 'How to make ORS at home', description: 'Oral rehydration solution prevents dangerous dehydration from diarrhoea.', content: 'Best option: use a WHO-recommended ORS sachet mixed with the exact amount of clean water shown on the pack. If no sachet is available, mix 6 level teaspoons of sugar and half a level teaspoon of salt in 1 litre of clean, boiled and cooled water. Give small sips often. Make fresh solution every 24 hours.', externalUrl: 'https://www.who.int/news-room/fact-sheets/detail/diarrhoeal-disease', durationLabel: null, sourceOrg: 'WHO' },
  { type: 'guide', categoryName: 'Heart Health', title: 'Hands-only CPR', description: 'How to help someone who has collapsed and is not breathing normally.', content: 'Call emergency services. Place the heel of your hand in the centre of the chest, other hand on top. Push hard and fast — about 5–6 cm deep, 100–120 times a minute (to the beat of "Stayin’ Alive"). Keep going until help arrives or an AED is ready to use.', externalUrl: 'https://www.nhs.uk/conditions/first-aid/cpr/', durationLabel: null, sourceOrg: 'NHS' },
  { type: 'guide', categoryName: 'Medicines', title: 'Using medicines safely', description: 'Simple rules to avoid medicine mistakes at home.', content: 'Keep an up-to-date list of all medicines and supplements you take. Read labels and dose instructions. Never share prescription medicines. Store medicines out of children’s reach. Ask a pharmacist before combining medicines, and return expired medicines to a pharmacy.', externalUrl: 'https://medlineplus.gov/medicines.html', durationLabel: null, sourceOrg: 'MedlinePlus (NIH)' },

  // Mini lessons (videos)
  { type: 'video', categoryName: 'Hygiene', title: 'The 7 steps of handwashing', description: 'The technique health workers use to clean every part of the hand.', content: '1. Palm to palm. 2. Back of each hand. 3. Between fingers. 4. Backs of fingers. 5. Thumbs. 6. Fingertips into palms. 7. Wrists. Rinse and dry with a clean towel. The whole wash should take about 20–30 seconds.', externalUrl: 'https://www.who.int/campaigns/world-hand-hygiene-day', durationLabel: '3 min lesson', sourceOrg: 'WHO' },
  { type: 'video', categoryName: 'Heart Health', title: 'Measuring blood pressure at home', description: 'Get accurate readings every time with a home monitor.', content: 'Avoid caffeine, exercise and smoking for 30 minutes before. Sit with back supported, feet flat and arm at heart level. Use the right cuff size on bare skin. Take two readings one minute apart and record both.', externalUrl: 'https://www.nhs.uk/conditions/high-blood-pressure-hypertension/', durationLabel: '4 min lesson', sourceOrg: 'NHS' },
  { type: 'video', categoryName: 'Respiratory', title: 'Using an inhaler with a spacer', description: 'Get more medicine into your lungs with better technique.', content: 'Shake the inhaler and attach it to the spacer. Breathe out fully. Seal your lips around the mouthpiece, press the inhaler once, then breathe in slowly and hold for 10 seconds (or take 5 normal breaths). Wait 30 seconds before a second puff. Rinse your mouth after steroid inhalers.', externalUrl: 'https://www.nhs.uk/conditions/asthma/', durationLabel: '3 min lesson', sourceOrg: 'NHS' },

  // FAQs
  { type: 'faq', categoryName: 'General', title: 'Can HealthLens diagnose my symptoms?', description: 'About the Symptom Explorer', content: 'No. HealthLens is for education only. The Symptom Explorer shows conditions that commonly include the symptoms you select, so you can learn and have a better conversation with a doctor. Only a qualified healthcare professional can diagnose you.', externalUrl: null, durationLabel: null, sourceOrg: 'HealthLens' },
  { type: 'faq', categoryName: 'Fever', title: 'When is a fever dangerous?', description: 'Fever warning signs', content: 'Seek urgent care for a fever with a stiff neck, rash that does not fade when pressed, confusion, difficulty breathing, seizures, or bleeding. Babies under 3 months with a temperature of 38°C or higher need to see a doctor right away. A fever lasting more than 3 days should be checked.', externalUrl: null, durationLabel: null, sourceOrg: 'HealthLens' },
  { type: 'faq', categoryName: 'Medicines', title: 'Should I take antibiotics for a cold?', description: 'Antibiotics and viruses', content: 'No. Colds and flu are caused by viruses, and antibiotics only work on bacteria. Taking them unnecessarily can cause side effects and antibiotic resistance.', externalUrl: null, durationLabel: null, sourceOrg: 'HealthLens' },
  { type: 'faq', categoryName: 'Prevention', title: 'How often should I get a health check-up?', description: 'Routine screening', content: 'Healthy adults should check blood pressure at least yearly. From around age 30 (earlier if at risk), check blood sugar and cholesterol every 1–3 years. Women should follow cervical and breast screening advice. Your doctor will tailor this to your age and risks.', externalUrl: null, durationLabel: null, sourceOrg: 'HealthLens' },
  { type: 'faq', categoryName: 'Privacy', title: 'What data does HealthLens store?', description: 'Privacy', content: 'Search analytics are anonymous — no names or emails are attached. If you create an account, we store your name, email, saved items and recently viewed guides. You can turn off analytics in your Account settings at any time.', externalUrl: null, durationLabel: null, sourceOrg: 'HealthLens' },
  { type: 'faq', categoryName: 'Emergency', title: 'What should I do in a medical emergency?', description: 'Emergency help', content: 'Call your local emergency number immediately (112 in India and the EU, 911 in the US, 999 in the UK). Stay with the person, keep them calm, and follow the dispatcher’s instructions. See the HealthLens Emergency page for warning signs.', externalUrl: null, durationLabel: null, sourceOrg: 'HealthLens' },

  // Organisations
  { type: 'organization', categoryName: 'Global', title: 'World Health Organization (WHO)', description: 'Global public health guidance and fact sheets.', content: 'Authoritative fact sheets on diseases, outbreaks and prevention worldwide.', externalUrl: 'https://www.who.int/', durationLabel: null, sourceOrg: 'WHO' },
  { type: 'organization', categoryName: 'India', title: 'Ministry of Health & Family Welfare, India', description: 'National health programmes, advisories and schemes.', content: 'Official advisories, immunisation schedules and public health programmes for India.', externalUrl: 'https://www.mohfw.gov.in/', durationLabel: null, sourceOrg: 'MoHFW' },
  { type: 'organization', categoryName: 'USA', title: 'Centers for Disease Control and Prevention (CDC)', description: 'Disease prevention and health promotion.', content: 'Evidence-based information on diseases, vaccines and healthy living.', externalUrl: 'https://www.cdc.gov/', durationLabel: null, sourceOrg: 'CDC' },
  { type: 'organization', categoryName: 'UK', title: 'NHS Health A–Z', description: 'Plain-English guides to conditions and treatments.', content: 'Clear guides to hundreds of conditions, symptoms and treatments.', externalUrl: 'https://www.nhs.uk/conditions/', durationLabel: null, sourceOrg: 'NHS' },
  { type: 'organization', categoryName: 'USA', title: 'MedlinePlus (US National Library of Medicine)', description: 'Trusted health information from the NIH.', content: 'Health topics, medicines, lab tests and medical encyclopedia.', externalUrl: 'https://medlineplus.gov/', durationLabel: null, sourceOrg: 'NIH' },
];
