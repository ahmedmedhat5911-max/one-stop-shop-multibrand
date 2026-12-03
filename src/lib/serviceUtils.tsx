import { Scissors, Sparkles, Waves, Flower, Crown, Camera, Car, Gem, Loader2 } from 'lucide-react';

export const iconMap: Record<string, typeof Scissors> = {
  scissors: Scissors,
  sparkles: Sparkles,
  waves: Waves,
  flower: Flower,
  crown: Crown,
  camera: Camera,
  car: Car,
  gem: Gem,
};

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = iconMap[name] ?? Sparkles;
  return <Icon className={className} />;
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={`animate-spin ${className ?? ''}`} />;
}
