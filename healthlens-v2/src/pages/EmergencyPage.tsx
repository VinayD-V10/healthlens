import { AlertTriangle, HeartPulse, PhoneCall, ShieldAlert, Wind } from 'lucide-react';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer';
import { FirstAidGuides } from '../components/FirstAidGuides';

const NUMBERS = [
  { region: 'India', items: [['112', 'All emergencies'], ['108', 'Ambulance'], ['14416', 'Tele-MANAS (mental health, 24/7)'], ['1800116117', 'Poison helpline, AIIMS Delhi (24/7)']] },
  { region: 'EU & many countries', items: [['112', 'All emergencies']] },
  { region: 'United States & Canada', items: [['911', 'All emergencies'], ['988', 'Suicide & crisis line']] },
  { region: 'United Kingdom', items: [['999', 'Emergencies'], ['111', 'NHS urgent advice']] },
];

const EMERGENCY_SIGNS = [
  {
    title: 'Possible Heart Emergency',
    icon: HeartPulse,
    signs: [
      'Squeezing, crushing, or heavy pressure in the center of the chest lasting more than a few minutes',
      'Chest discomfort spreading to the left arm, jaw, neck, back, or stomach',
      'Sudden cold sweat, nausea, or fainting along with chest pain',
    ],
  },
  {
    title: 'Possible Stroke (Remember F.A.S.T.)',
    icon: ShieldAlert,
    signs: [
      'Face drooping or numbness on one side when smiling',
      'Arm weakness or numbness on one side of the body',
      'Slurred, confused, or sudden difficulty speaking',
      'Sudden severe headache, sudden loss of balance, or sudden vision loss',
    ],
  },
  {
    title: 'Severe Breathing Difficulty',
    icon: Wind,
    signs: [
      'Unable to speak in full sentences because of breathlessness',
      'Lips, face, or fingernails turning bluish or very pale',
      'Quick-relief asthma inhaler not helping during an attack',
      'Sudden swelling of the lips, tongue, or throat',
    ],
  },
  {
    title: 'Other Urgent Warning Signs',
    icon: AlertTriangle,
    signs: [
      'Heavy bleeding that will not stop with firm pressure',
      'A seizure lasting more than 5 minutes or a first-ever seizure',
      'Sudden confusion, unresponsiveness, or loss of consciousness',
      'Severe abdominal pain with repeated vomiting or coughing up blood',
    ],
  },
];

export function EmergencyPage() {
  return (
    <div className="space-y-8">
      <header className="p-6 sm:p-8 rounded-3xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 space-y-4">
        <div className="inline-flex items-center gap-2 text-sm font-bold text-rose-800 dark:text-rose-300">
          <PhoneCall className="w-5 h-5" />
          <span>Emergency Medical Guidance</span>
        </div>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-rose-950 dark:text-white">
          Know When to Call Emergency Services Immediately
        </h1>
        <p className="text-sm sm:text-base text-rose-900/90 dark:text-rose-100 max-w-3xl leading-relaxed">
          If you or someone near you has sudden, life-threatening symptoms, call your local
          emergency medical number right away (such as 911, 112, 999, or 108 depending on your
          country). Do not wait to see if urgent symptoms pass on their own.
        </p>
      </header>

      <section aria-labelledby="numbers-title">
        <h2 id="numbers-title" className="font-display text-2xl font-bold text-ink dark:text-white mb-4">Emergency numbers — tap to call</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {NUMBERS.map((group) => (
            <div key={group.region} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
              <p className="font-semibold text-slate-600 dark:text-slate-300">{group.region}</p>
              <ul className="mt-3 space-y-2">
                {group.items.map(([num, label]) => (
                  <li key={num + label}>
                    <a href={`tel:${num}`} className="group flex flex-wrap items-baseline gap-x-3">
                      <span className="font-display text-2xl font-extrabold text-alert tabular-nums whitespace-nowrap group-hover:underline underline-offset-4">{num.length > 9 ? num.replace(/(\d{4})(\d{3})(\d{3})/, "$1 $2 $3") : num}</span>
                      <span className="text-[0.95rem] text-slate-700 dark:text-slate-300">{label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <FirstAidGuides />

      <h2 className="font-display text-2xl font-bold text-ink dark:text-white">Warning signs to know</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {EMERGENCY_SIGNS.map((group) => {
          const Icon = group.icon;
          return (
            <section
              key={group.title}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {group.title}
                </h2>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {group.signs.map((sign, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="text-rose-600 dark:text-rose-400 font-bold">•</span>
                    <span>{sign}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          What to Share With Emergency Responders
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-600 dark:text-slate-300">
          <li>• Your exact location and a callback phone number</li>
          <li>• The main symptom and the exact time it started</li>
          <li>• Whether the person is awake and breathing normally</li>
          <li>• Any known allergies, chronic conditions, or current medicines</li>
        </ul>
      </section>

      <MedicalDisclaimer />
    </div>
  );
}
