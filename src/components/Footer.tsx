import { Instagram, MapPin, Phone, Twitter } from 'lucide-react';
import Logo from './Logo';
import { openCategoryPage } from '@/lib/useCatalog';
import { useLanguage } from '@/lib/language';
import { categoryDisplayNames } from '@/lib/images';

export default function Footer() {
  const { lang, t } = useLanguage();

  return (
    <footer id="contact" className="border-t border-gold-400/10 bg-burgundy-950 pb-10 pt-16">
      <div className="container-premium">
        <div className="grid gap-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-7 text-burgundy-100/65">{t.footer.about}</p>
            <div className="mt-6 flex gap-3">
              <a href="#" aria-label="Twitter" className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold-400/25 text-gold-300 transition-colors hover:bg-gold-400/10">
                <Twitter className="h-4 w-4" />
              </a>
              <a href="#" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold-400/25 text-gold-300 transition-colors hover:bg-gold-400/10">
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-display text-lg font-bold text-gold-400">{t.footer.quickLinks}</h4>
            <ul className="mt-5 space-y-3 text-sm text-burgundy-100/70">
              <li><a href="#home" className="transition-colors hover:text-gold-300">{t.nav.home}</a></li>
              <li><a href="#categories" className="transition-colors hover:text-gold-300">{t.categories.title}</a></li>
              <li><a href="#experience" className="transition-colors hover:text-gold-300">{t.nav.why}</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-lg font-bold text-gold-400">{t.footer.contactUs}</h4>
            <ul className="mt-5 space-y-4 text-sm text-burgundy-100/70">
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-gold-400" />
                <span dir="ltr">{t.cta.call}</span>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-gold-400" />
                <span className="text-burgundy-100/50">{t.footer.addressPlaceholder}</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-4 w-4 items-center justify-center text-gold-400">@</span>
                <span className="text-burgundy-100/50">{t.footer.emailPlaceholder}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-gold-400/10 pt-8 text-xs text-burgundy-100/50">
          {Object.entries(categoryDisplayNames).map(([slug, names]) => (
            <button
              key={slug}
              onClick={() => openCategoryPage(slug)}
              className="transition-colors hover:text-gold-300"
            >
              {names.name[lang]}
            </button>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-gold-400/10 pt-8 text-xs text-burgundy-100/50 sm:flex-row">
          <p>{t.footer.rights}</p>
          <p className="tracking-widest text-gold-400/70">{t.footer.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
