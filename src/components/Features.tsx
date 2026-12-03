import { CalendarCheck, HeartHandshake, Package, Layers } from 'lucide-react';
import { useLanguage } from '@/lib/language';

const icons = [Layers, CalendarCheck, Package, HeartHandshake];

export default function Features() {
  const { t } = useLanguage();

  return (
    <section id="experience" className="relative overflow-hidden bg-burgundy-950 py-20 sm:py-28">
      <div className="pattern-bg absolute inset-0 opacity-40" />
      <div className="absolute -bottom-32 right-1/3 h-80 w-80 rounded-full bg-burgundy-600/20 blur-3xl" />
      <div className="container-premium relative">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.3em] text-gold-400">{t.features.eyebrow}</p>
          <h2 className="mt-4 font-display text-3xl font-bold text-cream sm:text-4xl">
            {t.features.title}
          </h2>
          <div className="gold-line mx-auto mt-6" />
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.features.items.map((f, i) => {
            const Icon = icons[i] ?? Layers;
            return (
              <div
                key={f.title}
                style={{ animationDelay: `${i * 80}ms` }}
                className="animate-fade-up rounded-3xl border border-gold-400/15 bg-burgundy-900/50 p-6 backdrop-blur-sm transition-all duration-500 hover:-translate-y-2 hover:border-gold-400/40"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-400/10 ring-1 ring-gold-400/30">
                  <Icon className="h-6 w-6 text-gold-300" />
                </div>
                <h3 className="mt-5 font-bold text-cream">{f.title}</h3>
                <p className="mt-2 text-sm leading-7 text-burgundy-100/70">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
