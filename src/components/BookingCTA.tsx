import { CalendarCheck, Phone } from 'lucide-react';
import { useLanguage } from '@/lib/language';

export default function BookingCTA() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden bg-gradient-to-l from-burgundy-800 via-burgundy-700 to-burgundy-800 py-16 sm:py-20">
      <div className="pattern-bg absolute inset-0 opacity-40" />
      <div className="absolute -top-24 left-1/4 h-64 w-64 rounded-full bg-gold-500/15 blur-3xl" />
      <div className="container-premium relative">
        <div className="flex flex-col items-center gap-8 text-center lg:flex-row lg:justify-between lg:text-right">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-cream sm:text-4xl">{t.cta.title}</h2>
            <p className="mt-4 text-sm leading-7 text-burgundy-100/80 sm:text-base">{t.cta.subtitle}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href="#categories" className="btn-gold !px-8 !py-4">
              <CalendarCheck className="h-5 w-5" />
              {t.cta.book}
            </a>
           <a href="tel:+201556782015" className="btn-outline-gold !px-8 !py-4">
              <Phone className="h-5 w-5" />
              <span dir="ltr">{t.cta.call}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
