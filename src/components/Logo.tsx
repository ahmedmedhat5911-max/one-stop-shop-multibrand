import { Crown } from 'lucide-react';

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-burgundy-700 to-burgundy-950 shadow-lg shadow-burgundy-900/40 ring-1 ring-gold-400/50">
        <Crown className="h-5 w-5 text-gold-400" />
        <span className="absolute -bottom-1 -left-1 flex h-3 w-3 items-center justify-center rounded-full bg-gold-400" />
      </div>
      <div className="leading-tight">
        <p className="font-display text-lg font-bold tracking-wide text-gold-400 sm:text-xl">ONE STOP SHOP</p>
        {!compact && (
          <p className="text-[11px] font-medium tracking-[0.25em] text-burgundy-100/70">ون ستوب شوب</p>
        )}
      </div>
    </div>
  );
}
