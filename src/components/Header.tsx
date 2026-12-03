import { useEffect, useState } from 'react';
import { Globe, Menu, X } from 'lucide-react';
import Logo from './Logo';
import { useLanguage } from '@/lib/language';

const linkKeys = [
  { href: '#home', key: 'home' },
  { href: '#categories', key: 'services' },
  { href: '#experience', key: 'why' },
  { href: '#contact', key: 'contact' },
] as const;

export function LanguageSwitcher({ condensed = false }: { condensed?: boolean }) {
  const { lang, setLang, t } = useLanguage();

  if (condensed) {
    return (
      <button
        onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
        className="flex items-center gap-2 rounded-xl border border-gold-400/30 px-4 py-2.5 text-xs font-bold text-gold-300 transition-colors hover:bg-gold-400/10"
        aria-label={t.language.switchTo}
      >
        <Globe className="h-4 w-4" />
        {t.language.switchTo}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-1 rounded-full border border-gold-400/25 bg-burgundy-900/40 p-1" role="group" aria-label={t.language.label}>
      <button
        onClick={() => setLang('ar')}
        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-300 ${
          lang === 'ar' ? 'bg-gold-400 text-burgundy-950 shadow-md' : 'text-burgundy-100/70 hover:text-gold-300'
        }`}
        aria-pressed={lang === 'ar'}
      >
        العربية
      </button>
      <span className="text-[10px] text-gold-400/50">|</span>
      <button
        onClick={() => setLang('en')}
        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-300 ${
          lang === 'en' ? 'bg-gold-400 text-burgundy-950 shadow-md' : 'text-burgundy-100/70 hover:text-gold-300'
        }`}
        aria-pressed={lang === 'en'}
      >
        EN
      </button>
    </div>
  );
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled
          ? 'bg-burgundy-950/95 shadow-xl shadow-burgundy-950/30 backdrop-blur-md'
          : 'bg-gradient-to-b from-burgundy-950/80 to-transparent'
      }`}
    >
      <div className="container-premium flex h-20 items-center justify-between">
        <a href="#home" aria-label={t.nav.home}>
          <Logo />
        </a>

        <nav className="hidden items-center gap-7 md:flex">
          {linkKeys.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="group relative text-sm font-medium text-burgundy-100/85 transition-colors hover:text-gold-300"
            >
              {t.nav[l.key]}
              <span className="absolute -bottom-1.5 right-0 h-px w-0 bg-gold-400 transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
          <LanguageSwitcher />
          <a href="#categories" className="btn-gold !px-6 !py-2.5">
            {t.nav.book}
          </a>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher condensed />
          <button
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold-400/30 text-gold-300"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? t.booking.close : t.language.label}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        className={`overflow-hidden border-t border-gold-400/10 bg-burgundy-950/98 backdrop-blur-md transition-all duration-500 md:hidden ${
          open ? 'max-h-96' : 'max-h-0'
        }`}
      >
        <nav className="container-premium flex flex-col gap-1 py-4">
          {linkKeys.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-3 text-sm font-medium text-burgundy-100/85 transition-colors hover:bg-gold-400/10 hover:text-gold-300"
            >
              {t.nav[l.key]}
            </a>
          ))}
          <a href="#categories" onClick={() => setOpen(false)} className="btn-gold mt-2">
            {t.nav.book}
          </a>
        </nav>
      </div>
    </header>
  );
}
