/**
 * First-aid steps for the time before professional help arrives.
 *
 * Checked in December 2026 against:
 * - 2025 American Heart Association (AHA) CPR guidelines (choking, CPR)
 * - 2024 AHA and American Red Cross First Aid guidelines
 * - 2024 AHA/AAP drowning update
 * - Ministry of Health (India) snakebite treatment guideline
 * - WHO rabies guidance
 * Ask a doctor or certified first-aid trainer to review this file before a public launch.
 */
export interface FirstAidGuide {
  id: string;
  title: string;
  spot: string;
  steps: string[];
  avoid: string[];
  /** Symptom slugs that lead here from search. */
  symptoms: string[];
  /** Matches urgent wording that symptoms do not cover. */
  pattern?: RegExp;
  /** Usually not an emergency, so the page does not lead with "Call 112". */
  calm?: boolean;
  guide?: string;
}

export const FIRST_AID: FirstAidGuide[] = [
  {
    id: 'cpr',
    title: 'Not breathing (CPR)',
    spot: 'The person does not respond, and is not breathing or only gasping.',
    steps: [
      'Shout for help. Call 112 or 108 on speaker. Send someone for a defibrillator (AED).',
      'Lay the person flat on their back. Start at once, even if they are on a bed.',
      'Put the heel of one hand on the centre of the chest, with your other hand on top. Keep your arms straight.',
      'Push hard and fast: 5–6 cm deep, 100–120 times a minute. Let the chest rise fully each time.',
      'If you are trained, give 2 rescue breaths after every 30 pushes. If not, keep pushing without stopping.',
      'Use the AED as soon as it arrives and follow its voice. Continue until help takes over or the person breathes normally.',
    ],
    avoid: ['Do not stop to check for a pulse if you are not trained.', 'For a baby, use the heel of one hand or two thumbs with your hands around the chest. Push about 4 cm deep.'],
    symptoms: [],
    pattern: /not breathing|no pulse|stopped breathing|cardiac arrest|heart stopped|saans band|saans ruk|\bcpr\b/i,
  },
  {
    id: 'heart-attack',
    title: 'Chest pain or heart attack',
    spot: 'Pressure, squeezing or pain in the chest. It may spread to the arm, jaw or back, with sweating or breathlessness.',
    steps: [
      'Call 112 or 108 now. Do not drive yourself.',
      'Sit the person down in a comfortable position and loosen tight clothing.',
      'Ask the emergency operator about aspirin. It can help some adults, but not people with an aspirin allergy, bleeding, or medical advice against it. If in doubt, do not give it.',
      'Help them take their own prescribed heart medicine if they have it.',
      'If they collapse and are not breathing normally, start CPR.',
    ],
    avoid: ['Do not wait to see if it passes.', 'Do not assume it is only gas or acidity.'],
    symptoms: ['chest-pain'],
    pattern: /heart attack|dil ka daura/i,
    guide: 'heart-attack',
  },
  {
    id: 'stroke',
    title: 'Stroke',
    spot: 'Face drooping, arm weakness, slurred speech, or sudden loss of balance or vision.',
    steps: ['Call 112 or 108 now, even if the signs go away.', 'Note the time the person was last well. Doctors need it to choose treatment.', 'Keep them comfortable and stay with them.', 'If they are drowsy but breathing normally, roll them onto their side.', 'If they stop breathing normally, start CPR.'],
    avoid: ['Do not give food, drink or medicine, including aspirin.', 'Do not wait or try home remedies.'],
    symptoms: ['face-drooping', 'facial-weakness', 'sudden-severe-headache', 'sudden-confusion'],
    pattern: /\bstroke\b/i,
    guide: 'stroke',
  },
  {
    id: 'choking',
    title: 'Choking',
    spot: 'The person cannot breathe, speak or cough.',
    steps: [
      'If they can cough or speak, tell them to keep coughing. If they cannot, act now.',
      'Adult or child over 1: lean them forward and give 5 firm back blows between the shoulder blades.',
      'Then give 5 abdominal thrusts: stand behind, put a fist just above the navel and pull sharply in and up.',
      'Repeat 5 and 5 until the object comes out.',
      'Baby under 1: lay face down along your forearm for 5 back blows, then turn over for 5 chest thrusts with the heel of one hand. Repeat.',
      'If they become unresponsive, call 112 and start CPR.',
    ],
    avoid: ['Never give abdominal thrusts to a baby.', 'In late pregnancy, or if you cannot reach around the person, use chest thrusts.', 'Do not sweep the mouth blindly with your fingers.'],
    symptoms: [],
    pattern: /chok(e|ing)|gale (mein|me) (kuch )?(atak|phas)|food stuck in throat|swallowed (a )?(coin|battery|toy)/i,
    guide: 'choking',
  },
  {
    id: 'breathing',
    title: 'Severe breathing trouble or asthma attack',
    spot: 'Struggling to speak, blue or grey lips, or an inhaler that is not helping.',
    steps: ['Call 112 or 108.', 'Sit the person upright and keep them calm.', 'Help them use their own quick-relief inhaler, with a spacer if they have one, as on their action plan.', 'Move away from smoke, dust or fumes.', 'If they stop breathing normally, start CPR.'],
    avoid: ['Do not lay them flat.', 'Do not leave them alone.'],
    symptoms: ['severe-breathing-difficulty', 'noisy-breathing'],
    guide: 'asthma',
  },
  {
    id: 'allergy',
    title: 'Severe allergic reaction',
    spot: 'Swelling of the lips, tongue or throat, trouble breathing, or collapse after food, medicine or a sting.',
    steps: ['Use an adrenaline (epinephrine) injector at once if the person has one. Inject into the outer thigh.', 'Call 112 or 108.', 'Lay them down with legs raised. If breathing is hard, let them sit up.', 'If there is no improvement and help is over 5–10 minutes away, a second injector dose may be used.', 'Go to hospital even if they feel better.'],
    avoid: ['Do not rely on antihistamine tablets.', 'Do not let them stand or walk suddenly.'],
    symptoms: ['face-lip-swelling'],
    pattern: /anaphyla|allergic shock/i,
    guide: 'anaphylaxis',
  },
  {
    id: 'bleeding',
    title: 'Heavy bleeding',
    spot: 'Blood that spurts, pools or soaks through cloth.',
    steps: ['Call 112 or 108.', 'Press hard on the wound with a clean cloth or your hand. Do not lift it to look.', 'If blood soaks through, add more cloth and press harder.', 'For life-threatening bleeding from an arm or leg that pressure does not stop, use a proper tourniquet above the wound if you have one and know how. Note the time.', 'Lay the person down and keep them warm.'],
    avoid: ['Do not remove an object stuck in the wound. Press around it.', 'Do not give food or drink.'],
    symptoms: ['vomiting-blood', 'coughing-blood', 'pregnancy-bleeding'],
    pattern: /heavy bleeding|bleeding (a lot|heavily|badly|wont stop|won't stop|not stopping)|khoon (nahi|band nahi|beh)|bleeding to death/i,
    guide: 'severe-bleeding-shock',
  },
  {
    id: 'snake-bite',
    title: 'Snake bite',
    spot: 'Any bite or suspected bite. Some venomous bites barely hurt.',
    steps: ['Call 108 or 112. Go to a hospital that has antivenom.', 'Keep the person calm and completely still. Carry them if possible.', 'Remove rings, watches, shoes and tight clothing near the bite.', 'Splint the limb like a broken bone, without cutting off blood flow.', 'Lay them on their left side if drowsy, and watch their breathing.', 'Tell the doctor about any drooping eyelids, swelling or bleeding.'],
    avoid: ['Do not cut, suck, wash or ice the bite.', 'Do not tie a tourniquet.', 'Do not go to a faith healer or try to catch the snake.', 'Do not give food or drink.'],
    symptoms: ['snake-bite'],
    guide: 'snake-bite-envenoming',
  },
  {
    id: 'animal-bite',
    title: 'Dog, cat or monkey bite',
    spot: 'Any bite or scratch that breaks the skin, or a lick on broken skin.',
    steps: ['Wash the wound with soap and running water for at least 15 minutes.', 'Apply povidone-iodine if you have it.', 'Go to a hospital the same day for rabies vaccine, and rabies immunoglobulin if needed.', 'Ask about a tetanus injection.', 'Complete every vaccine dose.'],
    avoid: ['Do not apply chilli, turmeric, oil or lime.', 'Do not wait to see if the animal becomes sick.', 'Once rabies symptoms start, it is almost always fatal.'],
    symptoms: ['animal-bite'],
    guide: 'rabies',
  },
  {
    id: 'poisoning',
    title: 'Poisoning or overdose',
    spot: 'Swallowed chemicals, pesticide, or too much medicine, even with no symptoms yet.',
    steps: ['Call 112 or 108. In India, you can also call the National Poisons Information Centre at AIIMS on 1800 116 117.', 'Keep the bottle, packet or plant and take it to hospital.', 'If poison is on the skin, remove clothing and rinse with running water for at least 15 minutes.', 'If the person is drowsy but breathing, roll them onto their side.', 'If they are not breathing normally, start CPR, and avoid contact with the poison.'],
    avoid: ['Do not make them vomit.', 'Do not give salt water, milk or food unless a poison expert tells you to.', 'Do not wait for symptoms.'],
    symptoms: ['swallowed-poison'],
    guide: 'poisoning',
  },
  {
    id: 'burns',
    title: 'Burns',
    spot: 'Skin damaged by heat, steam, chemicals or electricity.',
    steps: ['Stop the burning and move away from the source.', 'Cool the burn under clean running water for up to 20 minutes. Keep the rest of the body warm, especially in children.', 'Remove rings, watches and loose clothing before swelling starts.', 'Cover loosely with a clean, non-stick cloth.', 'For a chemical burn, brush off dry powder first, then rinse for at least 15 minutes.', 'Go to hospital for burns bigger than the person’s palm, or on the face, hands, feet or genitals.'],
    avoid: ['Do not use ice, toothpaste, butter, turmeric or oil.', 'Do not burst blisters or pull off stuck clothing.'],
    symptoms: ['burn-injury'],
    guide: 'burns',
  },
  {
    id: 'seizure',
    title: 'Seizure (fit)',
    spot: 'Stiffening, jerking or loss of awareness.',
    steps: ['Help the person to the ground and clear the area around them.', 'Put something soft under the head and note the time.', 'Roll them onto their side, and stay until fully awake.', 'Call 112 if it is a first seizure, lasts over 5 minutes, repeats, happens in water or pregnancy, causes injury, or breathing is difficult.'],
    avoid: ['Do not hold them down.', 'Do not put anything in the mouth.', 'Do not give water, food or medicine by mouth, or make them smell a shoe or onion.'],
    symptoms: ['seizures'],
    guide: 'epilepsy',
  },
  {
    id: 'heat-stroke',
    title: 'Heat stroke',
    spot: 'Very hot body with confusion, collapse or seizure in hot conditions.',
    steps: ['Call 112 or 108.', 'Move to shade or a cool room and remove extra clothing.', 'Cool fast: put the body, up to the neck, in cool water if this is safe. Otherwise pour water over them and fan hard.', 'Put cold packs or wet towels on the neck, armpits and groin.', 'Keep cooling until help arrives or they are alert again.'],
    avoid: ['Do not give drinks if they are confused or drowsy.', 'Do not rely on paracetamol. It does not treat heat stroke.'],
    symptoms: ['very-hot-body'],
    guide: 'heat-stroke',
  },
  {
    id: 'low-sugar',
    title: 'Low blood sugar in diabetes',
    spot: 'Shaking, sweating, hunger or confusion in someone taking diabetes medicine.',
    steps: ['If fully awake and able to swallow, give about 20 g of sugar: glucose tablets, 4–5 teaspoons of sugar in water, or a non-diet sugary drink.', 'Wait 10 minutes and check again. If they are no better, call 112.', 'When better, give a snack and find out why it happened.'],
    avoid: ['Never put food or drink in the mouth of someone who is unconscious or cannot swallow. Call 112.', 'Do not give insulin.'],
    symptoms: [],
    pattern: /(low|kam) (blood )?sugar|sugar (is )?(low|kam)|hypoglyc/i,
    guide: 'hypoglycaemia',
  },
  {
    id: 'head-injury',
    title: 'Head, neck or serious injury',
    spot: 'A hard blow to the head, a fall from height or a road accident.',
    steps: ['Call 112 or 108 for unconsciousness, repeated vomiting, worsening headache, confusion, a seizure or vision changes.', 'Keep the person still, especially the head and neck.', 'Press on bleeding wounds with a clean cloth.', 'Support a broken limb in the position you find it.', 'Watch their breathing, and stay with them.'],
    avoid: ['Do not move them unless there is danger.', 'Do not remove a helmet unless they cannot breathe.', 'Do not straighten a bent limb.'],
    symptoms: ['head-knock', 'injury-deformity'],
    pattern: /road accident|bike accident|car accident/i,
    guide: 'head-injury',
  },
  {
    id: 'electric-shock',
    title: 'Electric shock',
    spot: 'Contact with live current or lightning.',
    steps: ['Do not touch the person until the power is off.', 'Switch off the mains. For high-voltage lines, stay far away and call 112.', 'If you cannot turn it off at home, stand on something dry and push the source away with dry wood or plastic.', 'Check breathing. Start CPR if they are not breathing normally.', 'Go to hospital even if they look fine.'],
    avoid: ['Never use metal or anything wet.', 'Do not go near fallen power lines.'],
    symptoms: [],
    pattern: /electric shock|electrocut|current lag|bijli ka (jhatka|current)|bijli lag/i,
    guide: 'electric-shock-injury',
  },
  {
    id: 'drowning',
    title: 'Drowning',
    spot: 'Pulled from water and not breathing normally.',
    steps: ['Get the person out only if it is safe for you. Throw or reach with something that floats.', 'Call 112 or 108.', 'If they are not breathing, start CPR. If trained, give 2 rescue breaths first, then 30 chest pushes, and repeat.', 'If breathing, lay them on their side and keep them warm.', 'Go to hospital even if they recover.'],
    avoid: ['Do not press the belly or hang them upside down to drain water.', 'Do not jump in if you cannot swim well.'],
    symptoms: [],
    pattern: /drown|pani (mein|me) doob|doob gaya/i,
    guide: 'drowning',
  },
  {
    id: 'unconscious',
    title: 'Fainting or unconscious',
    spot: 'The person collapses or cannot be woken.',
    steps: ['Check if they respond and are breathing normally.', 'Not breathing normally: call 112 and start CPR.', 'Breathing normally but not waking: call 112 and roll them onto their side.', 'If it was a brief faint, lay them flat, raise the legs and loosen tight clothing.', 'Get medical care if there was chest pain, injury, pregnancy, diabetes, or no clear cause.'],
    avoid: ['Do not pour water into the mouth.', 'Do not leave them alone.'],
    symptoms: ['fainting'],
    pattern: /unconscious|behosh|wont wake|won't wake/i,
  },
  {
    id: 'eye-injury',
    title: 'Chemical in the eye',
    spot: 'Splash of cleaner, acid, lime (chuna) or other chemical.',
    steps: ['Rinse at once with plenty of clean tap water for at least 15 minutes.', 'Hold the eyelids open and keep the affected eye lower than the other.', 'Remove contact lenses if they come out easily.', 'Go to an emergency eye department straight away.'],
    avoid: ['Do not rub the eye.', 'Do not put in milk, rose water or other chemicals.'],
    symptoms: ['vision-loss'],
    pattern: /(chemical|acid|chuna|cleaner).{0,20}(eye|aankh)|(eye|aankh).{0,20}(chemical|acid|chuna)/i,
  },
  {
    id: 'mental-health',
    title: 'Thoughts of suicide or self-harm',
    spot: 'You, or someone you know, may be in danger.',
    steps: ['Call Tele-MANAS on 14416. It is free and open day and night in India.', 'If there is immediate danger, call 112 or go to the nearest hospital.', 'Tell someone you trust now, and stay with another person.', 'If you are with someone at risk, stay with them, listen calmly and ask directly if they are thinking about suicide.'],
    avoid: ['Do not leave the person alone.', 'Do not promise to keep it a secret.'],
    symptoms: [],
    pattern: /suicid|kill (my|him|her)self|end my life|want to die|self[- ]?harm|marna chah|jeena nahi|cut(ting)? myself/i,
  },
];

/** Finds first-aid guides that fit the words or the symptoms in a search. */
export function findFirstAid(query: string, symptomSlugs: string[]): FirstAidGuide[] {
  const crisis = FIRST_AID.find((g) => g.id === 'mental-health')!;
  if (crisis.pattern!.test(query)) return [crisis];
  return FIRST_AID.filter((g) => g.pattern?.test(query) || g.symptoms.some((s) => symptomSlugs.includes(s))).slice(0, 3);
}
