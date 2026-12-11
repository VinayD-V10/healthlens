export interface SeedSymptom {
  slug: string;
  name: string;
  bodySystem: string;
  simpleExplanation: string;
  isUrgentFlag?: boolean;
}

export const SEED_SYMPTOMS: SeedSymptom[] = [
  // General
  { slug: 'fever', name: 'Fever', bodySystem: 'General', simpleExplanation: 'A body temperature of 38°C (100.4°F) or higher. It usually means the body is fighting an infection.' },
  { slug: 'fatigue', name: 'Tiredness or fatigue', bodySystem: 'General', simpleExplanation: 'Feeling unusually tired or drained, even after rest, so that everyday tasks feel harder.' },
  { slug: 'chills', name: 'Chills or shivering', bodySystem: 'General', simpleExplanation: 'Feeling cold and shaking, often as a fever is rising.' },
  { slug: 'night-sweats', name: 'Night sweats', bodySystem: 'General', simpleExplanation: 'Heavy sweating during sleep that can soak clothes or bedsheets.' },
  { slug: 'unexplained-weight-loss', name: 'Unexplained weight loss', bodySystem: 'General', simpleExplanation: 'Losing weight without trying, through diet or exercise.' },
  { slug: 'weight-gain', name: 'Unexplained weight gain', bodySystem: 'General', simpleExplanation: 'Putting on weight without a clear change in eating or activity.' },
  { slug: 'body-aches', name: 'Muscle and body aches', bodySystem: 'General', simpleExplanation: 'General soreness or pain in the muscles, common with viral infections.' },
  { slug: 'loss-of-appetite', name: 'Loss of appetite', bodySystem: 'General', simpleExplanation: 'Not feeling hungry or not wanting to eat as usual.' },
  { slug: 'feeling-cold', name: 'Always feeling cold', bodySystem: 'General', simpleExplanation: 'Feeling cold when others around you feel comfortable.' },
  { slug: 'excessive-thirst', name: 'Excessive thirst', bodySystem: 'General', simpleExplanation: 'Feeling very thirsty most of the time and needing to drink much more than usual.' },
  { slug: 'pale-skin', name: 'Pale skin', bodySystem: 'General', simpleExplanation: 'Skin, inner eyelids or nail beds looking lighter than normal.' },

  // Heart & circulation
  { slug: 'chest-pain', name: 'Chest pain or pressure', bodySystem: 'Heart & Circulation', simpleExplanation: 'Pain, squeezing or heaviness in the chest that may spread to the arm, jaw, neck or back. Sudden chest pain needs emergency care.', isUrgentFlag: true },
  { slug: 'palpitations', name: 'Palpitations', bodySystem: 'Heart & Circulation', simpleExplanation: 'Noticing your heartbeat — fluttering, pounding or skipping beats.' },
  { slug: 'swollen-legs', name: 'Swollen ankles or legs', bodySystem: 'Heart & Circulation', simpleExplanation: 'Puffiness in the feet, ankles or legs caused by fluid build-up.' },
  { slug: 'dizziness', name: 'Dizziness or light-headedness', bodySystem: 'Heart & Circulation', simpleExplanation: 'Feeling unsteady, faint or as if the room is spinning.' },
  { slug: 'fainting', name: 'Fainting', bodySystem: 'Heart & Circulation', simpleExplanation: 'Briefly passing out or losing consciousness.', isUrgentFlag: true },

  // Breathing
  { slug: 'cough', name: 'Cough', bodySystem: 'Lungs & Breathing', simpleExplanation: 'The body’s way of clearing the airways. A cough lasting more than 3 weeks should be checked.' },
  { slug: 'coughing-blood', name: 'Coughing up blood', bodySystem: 'Lungs & Breathing', simpleExplanation: 'Blood or blood-streaked mucus when coughing.', isUrgentFlag: true },
  { slug: 'shortness-of-breath', name: 'Shortness of breath', bodySystem: 'Lungs & Breathing', simpleExplanation: 'Feeling out of breath more easily than usual, for example on stairs.' },
  { slug: 'severe-breathing-difficulty', name: 'Severe difficulty breathing', bodySystem: 'Lungs & Breathing', simpleExplanation: 'Struggling to breathe or speak, or lips turning blue or grey. Call emergency services.', isUrgentFlag: true },
  { slug: 'wheezing', name: 'Wheezing', bodySystem: 'Lungs & Breathing', simpleExplanation: 'A whistling sound when breathing, caused by narrowed airways.' },
  { slug: 'chest-tightness', name: 'Chest tightness', bodySystem: 'Lungs & Breathing', simpleExplanation: 'A feeling that the chest is tight or squeezed, often with breathing problems.' },
  { slug: 'sneezing', name: 'Sneezing', bodySystem: 'Lungs & Breathing', simpleExplanation: 'Sudden bursts of air through the nose, often from irritation or allergies.' },
  { slug: 'runny-nose', name: 'Runny or blocked nose', bodySystem: 'Lungs & Breathing', simpleExplanation: 'A dripping or stuffy nose from swelling inside the nose.' },
  { slug: 'sore-throat', name: 'Sore throat', bodySystem: 'Lungs & Breathing', simpleExplanation: 'Pain, scratchiness or irritation in the throat, often worse when swallowing.' },

  // Brain & nerves
  { slug: 'headache', name: 'Headache', bodySystem: 'Brain & Nerves', simpleExplanation: 'Pain anywhere in the head. Most headaches are not serious.' },
  { slug: 'sudden-severe-headache', name: 'Sudden, severe headache', bodySystem: 'Brain & Nerves', simpleExplanation: 'A sudden "worst ever" headache that peaks within seconds or minutes. This needs emergency care.', isUrgentFlag: true },
  { slug: 'face-drooping', name: 'Face drooping or arm weakness', bodySystem: 'Brain & Nerves', simpleExplanation: 'One side of the face drooping, or sudden weakness in an arm or leg — possible stroke. Call emergency services.', isUrgentFlag: true },
  { slug: 'sudden-confusion', name: 'Sudden confusion', bodySystem: 'Brain & Nerves', simpleExplanation: 'Suddenly being confused, very drowsy or hard to wake, or having trouble speaking.', isUrgentFlag: true },
  { slug: 'seizures', name: 'Seizure (fit)', bodySystem: 'Brain & Nerves', simpleExplanation: 'Uncontrolled shaking or jerking, staring spells or loss of awareness.', isUrgentFlag: true },
  { slug: 'sensitivity-to-light', name: 'Sensitivity to light or sound', bodySystem: 'Brain & Nerves', simpleExplanation: 'Light or noise feels uncomfortable or makes a headache worse.' },
  { slug: 'blurred-vision', name: 'Blurred vision', bodySystem: 'Brain & Nerves', simpleExplanation: 'Things look fuzzy or out of focus. Sudden vision loss needs urgent care.' },
  { slug: 'numbness-tingling', name: 'Numbness or tingling', bodySystem: 'Brain & Nerves', simpleExplanation: 'Pins and needles or loss of feeling, often in the hands or feet.' },

  // Mind & mood
  { slug: 'low-mood', name: 'Persistent low mood', bodySystem: 'Mind & Mood', simpleExplanation: 'Feeling sad, empty or hopeless most of the day for two weeks or more.' },
  { slug: 'loss-of-interest', name: 'Loss of interest or pleasure', bodySystem: 'Mind & Mood', simpleExplanation: 'No longer enjoying things you used to like.' },
  { slug: 'excessive-worry', name: 'Excessive worry', bodySystem: 'Mind & Mood', simpleExplanation: 'Worry that is hard to control and gets in the way of daily life.' },
  { slug: 'restlessness', name: 'Restlessness or feeling on edge', bodySystem: 'Mind & Mood', simpleExplanation: 'Feeling tense, keyed up or unable to relax.' },
  { slug: 'sleep-problems', name: 'Sleep problems', bodySystem: 'Mind & Mood', simpleExplanation: 'Trouble falling asleep, staying asleep, or sleeping much more than usual.' },

  // Digestive
  { slug: 'nausea', name: 'Nausea', bodySystem: 'Digestive', simpleExplanation: 'Feeling sick to your stomach, as if you might vomit.' },
  { slug: 'vomiting', name: 'Vomiting', bodySystem: 'Digestive', simpleExplanation: 'Being sick. Repeated vomiting can cause dehydration.' },
  { slug: 'diarrhea', name: 'Diarrhoea', bodySystem: 'Digestive', simpleExplanation: 'Loose or watery stools three or more times a day.' },
  { slug: 'constipation', name: 'Constipation', bodySystem: 'Digestive', simpleExplanation: 'Passing stools less often than usual, or stools that are hard and difficult to pass.' },
  { slug: 'abdominal-pain', name: 'Stomach (abdominal) pain', bodySystem: 'Digestive', simpleExplanation: 'Pain or cramping anywhere in the belly area.' },
  { slug: 'severe-abdominal-pain', name: 'Severe or persistent belly pain', bodySystem: 'Digestive', simpleExplanation: 'Intense belly pain that does not go away, or pain with a hard, swollen belly.', isUrgentFlag: true },
  { slug: 'heartburn', name: 'Heartburn', bodySystem: 'Digestive', simpleExplanation: 'A burning feeling in the chest or throat, often after eating or lying down.' },
  { slug: 'bloating', name: 'Bloating', bodySystem: 'Digestive', simpleExplanation: 'A full, tight or swollen feeling in the belly.' },
  { slug: 'blood-in-stool', name: 'Blood in stool or black stools', bodySystem: 'Digestive', simpleExplanation: 'Red blood in or on stools, or black, tar-like stools.', isUrgentFlag: true },

  // Skin
  { slug: 'rash', name: 'Skin rash', bodySystem: 'Skin', simpleExplanation: 'A change in skin colour or texture, such as red spots or patches.' },
  { slug: 'itchy-skin', name: 'Itchy skin', bodySystem: 'Skin', simpleExplanation: 'An irritating feeling that makes you want to scratch.' },
  { slug: 'dry-skin', name: 'Dry or cracked skin', bodySystem: 'Skin', simpleExplanation: 'Rough, flaky or cracked skin that may sting or itch.' },
  { slug: 'scaly-patches', name: 'Thick, scaly patches', bodySystem: 'Skin', simpleExplanation: 'Raised patches of skin covered with silvery or flaky scales.' },
  { slug: 'itchy-eyes', name: 'Itchy, watery eyes', bodySystem: 'Skin', simpleExplanation: 'Red, itchy or watering eyes, common with allergies.' },
  { slug: 'slow-healing-wounds', name: 'Slow-healing cuts or sores', bodySystem: 'Skin', simpleExplanation: 'Small cuts or sores that take much longer than usual to heal.' },
  { slug: 'bleeding-gums', name: 'Bleeding gums or nose, easy bruising', bodySystem: 'Skin', simpleExplanation: 'Unusual bleeding from the gums or nose, or bruising easily. During a fever this can be a danger sign.', isUrgentFlag: true },

  // Bones & joints
  { slug: 'joint-pain', name: 'Joint pain', bodySystem: 'Bones & Joints', simpleExplanation: 'Pain in joints such as knees, hips, hands or shoulders.' },
  { slug: 'joint-stiffness', name: 'Joint stiffness', bodySystem: 'Bones & Joints', simpleExplanation: 'Joints feel stiff and hard to move, especially in the morning.' },
  { slug: 'joint-swelling', name: 'Swollen joints', bodySystem: 'Bones & Joints', simpleExplanation: 'Joints that look puffy and may feel warm or tender.' },
  { slug: 'back-pain', name: 'Back pain', bodySystem: 'Bones & Joints', simpleExplanation: 'Pain, aching or stiffness anywhere along the back.' },
  { slug: 'fracture-minor-fall', name: 'Broken bone after a minor fall', bodySystem: 'Bones & Joints', simpleExplanation: 'A bone breaking from a small bump or fall that would not normally cause a fracture.' },

  // Urinary
  { slug: 'frequent-urination', name: 'Frequent urination', bodySystem: 'Urinary', simpleExplanation: 'Needing to pass urine much more often than usual, including at night.' },
  { slug: 'painful-urination', name: 'Burning when urinating', bodySystem: 'Urinary', simpleExplanation: 'Pain, stinging or burning when passing urine.' },
  { slug: 'cloudy-urine', name: 'Cloudy or strong-smelling urine', bodySystem: 'Urinary', simpleExplanation: 'Urine that looks cloudy, dark or smells unusually strong.' },
];
