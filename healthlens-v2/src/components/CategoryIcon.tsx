import {
  Activity,
  Apple,
  Baby,
  Brain,
  Droplets,
  Eye,
  Flower,
  Heart,
  Leaf,
  Ribbon,
  ShieldAlert,
  Siren,
  Sparkles,
  Stethoscope,
  Wind,
} from 'lucide-react';

interface CategoryIconProps {
  iconName?: string;
  colorTheme?: string;
  size?: 'sm' | 'md' | 'lg';
}

const COLOR_MAP: Record<string, string> = {
  rose: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  indigo: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  teal: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300',
  cyan: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300',
  lime: 'bg-lime-50 text-lime-700 dark:bg-lime-950/60 dark:text-lime-300',
};

export function CategoryIcon({
  iconName = 'Activity',
  colorTheme = 'teal',
  size = 'md',
}: CategoryIconProps) {
  const iconClass = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';
  const boxClass =
    size === 'sm'
      ? 'w-9 h-9 rounded-lg'
      : size === 'lg'
        ? 'w-12 h-12 rounded-2xl'
        : 'w-10 h-10 rounded-xl';

  const colorClasses = COLOR_MAP[colorTheme] || COLOR_MAP.teal;

  const renderIcon = () => {
    switch (iconName) {
      case 'Heart':
        return <Heart className={iconClass} />;
      case 'Wind':
        return <Wind className={iconClass} />;
      case 'ShieldAlert':
        return <ShieldAlert className={iconClass} />;
      case 'Brain':
        return <Brain className={iconClass} />;
      case 'Apple':
        return <Apple className={iconClass} />;
      case 'Sparkles':
        return <Sparkles className={iconClass} />;
      case 'Leaf':
        return <Leaf className={iconClass} />;
      case 'Stethoscope':
        return <Stethoscope className={iconClass} />;
      case 'Baby':
        return <Baby className={iconClass} />;
      case 'Droplets':
        return <Droplets className={iconClass} />;
      case 'Eye':
        return <Eye className={iconClass} />;
      case 'Flower':
        return <Flower className={iconClass} />;
      case 'Ribbon':
        return <Ribbon className={iconClass} />;
      case 'Siren':
        return <Siren className={iconClass} />;
      default:
        return <Activity className={iconClass} />;
    }
  };

  return (
    <div className={`${boxClass} ${colorClasses} flex items-center justify-center shrink-0`}>
      {renderIcon()}
    </div>
  );
}
