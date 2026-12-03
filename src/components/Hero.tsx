import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { useLanguage } from '@/lib/language';
import { heroBackdropImage } from '@/lib/images';
import SearchResults from './SearchResults';
import type { CategoryWithServices } from '@/lib/types';

interface HeroProps {
  query: string;
  onQueryChange: (q: string) => void;
  categories: CategoryWithServices[];
}

interface Particle {
  left: string;
  top: string;
  size: number;
  duration: number;
  delay: number;
  drift: number;
}

const PARTICLE_COUNT_DESKTOP = 26;
const PARTICLE_COUNT_MOBILE = 12;

function useParticles(): Particle[] {
  return useMemo(() => {
    const isSmall = typeof window !== 'undefined' && window.innerWidth < 640;
    const count = isSmall ? PARTICLE_COUNT_MOBILE : PARTICLE_COUNT_DESKTOP;
    return Array.from({ length: count }, (_, i) => ({
      left: `${(i * 37 + 11) % 100}%`,
      top: `${(i * 53 + 7) % 100}%`,
      size: 2 + ((i * 7) % 4),
      duration: 7 + ((i * 3) % 9),
      delay: (i * 0.7) % 6,
      drift: ((i % 5) - 2) * 14,
    }));
  }, []);
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function GoldenCrest() {
  return (
    <svg viewBox="0 0 120 72" className="h-10 w-16 text-gold-400 sm:h-12 sm:w-20" fill="none" aria-hidden>
      <path
        d="M14 58 L22 26 L38 44 L60 14 L82 44 L98 26 L106 58 Z"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
        fill="rgba(212,175,55,0.12)"
      />
      <circle cx="60" cy="10" r="4" fill="currentColor" />
      <circle cx="22" cy="22" r="3" fill="currentColor" />
      <circle cx="98" cy="22" r="3" fill="currentColor" />
      <path d="M20 64 H100" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function Hero({ query, onQueryChange, categories }: HeroProps) {
  const { t } = useLanguage();
  const particles = useParticles();
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: MouseEvent) => {
      if (window.innerWidth < 768) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [reducedMotion]);

  const bgShift = reducedMotion
    ? undefined
    : { transform: `translate3d(${parallax.x * -10}px, ${parallax.y * -6}px, 0) scale(1.08)` };
  const contentShift = reducedMotion
    ? undefined
    : { transform: `translate3d(${parallax.x * 6}px, ${parallax.y * 4}px, 0)` };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative overflow-hidden bg-burgundy-950 pb-28 pt-32 sm:pt-40"
      aria-label={t.hero.badge}
    >
      {/* Backdrop photo + burgundy wash */}
      <div className="absolute inset-0">
        <div style={bgShift} className="h-full w-full transition-transform duration-300 ease-out">
          <img
            src={heroBackdropImage}
            alt=""
            aria-hidden
            className="h-full w-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-burgundy-950/85 via-burgundy-950/75 to-burgundy-950" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(140,36,52,0.45),transparent_65%)]" />
        </div>
      </div>

      {/* Golden light rays */}
      {!reducedMotion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <div className="hero-light-ray animate-[heroRay_9s_ease-in-out_infinite]" />
          <div className="hero-light-ray -rotate-12 animate-[heroRay_11s_ease-in-out_1.5s_infinite] !right-auto !left-1/4" />
        </div>
      )}

      {/* Floating golden particles */}
      {!reducedMotion && (
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {particles.map((p, i) => (
            <span
              key={i}
              className="hero-particle"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                animationDuration: `${p.duration}s`,
                animationDelay: `${p.delay}s`,
                ['--drift' as string]: `${p.drift}px`,
              }}
            />
          ))}
        </div>
      )}

      {/* Center content */}
      <div ref={contentRef} style={contentShift} className="container-premium relative transition-transform duration-300 ease-out">
        <div className="mx-auto max-w-3xl text-center">
          {/* Central cinematic logo */}
          <div className="hero-logo-reveal mx-auto flex w-fit flex-col items-center" style={{ animationDelay: '900ms' }}>
            <div className="relative">
              <div className="hero-logo-halo" aria-hidden />
              <div className="hero-logo-3d relative flex flex-col items-center gap-2 px-6 py-4">
                <GoldenCrest />
                <p className="font-display text-3xl font-bold tracking-wide text-transparent sm:text-5xl">
                  <span className="gold-text drop-shadow-[0_2px_12px_rgba(212,175,55,0.45)]">ONE STOP SHOP</span>
                </p>
                <p className="text-[11px] font-medium tracking-[0.45em] text-gold-300/90 sm:text-sm sm:tracking-[0.6em]">
                  ون ستوب شوب
                </p>
                <div className="gold-line mt-2 !w-40" />
              </div>
            </div>
          </div>

          <div className="animate-fade-up mt-10 inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-5 py-2 text-xs font-medium tracking-widest text-gold-300" style={{ animationDelay: '1400ms' }}>
            <Sparkles className="h-3.5 w-3.5" />
            {t.hero.badge}
          </div>

          <h1
            className="hero-headline-reveal mt-8 font-display text-4xl font-bold leading-[1.3] text-cream sm:text-6xl sm:leading-[1.25]"
            style={{ animationDelay: '1550ms' }}
          >
            {t.hero.headline}
            <span className="gold-text mt-2 block drop-shadow-[0_2px_12px_rgba(212,175,55,0.35)]">
              {t.hero.headlineAccent}
            </span>
          </h1>

          <p
            className="animate-fade-up mx-auto mt-6 max-w-2xl text-sm leading-8 text-burgundy-100/80 sm:text-lg"
            style={{ animationDelay: '1750ms' }}
          >
            {t.hero.description}
          </p>

          <div className="animate-fade-up mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row" style={{ animationDelay: '1900ms' }}>
            <a href="#categories" className="btn-gold hero-btn-glow !px-9 !py-4">
              {t.hero.primaryBtn}
            </a>
            <a href="#categories" className="btn-outline-gold hero-btn-glow !px-9 !py-4">
              {t.hero.secondaryBtn}
            </a>
          </div>

          <div className="animate-fade-up mx-auto mt-10 max-w-xl" style={{ animationDelay: '2050ms' }}>
            <div className="relative">
              <Search className="pointer-events-none absolute right-5 top-1/2 h-5 w-5 -translate-y-1/2 text-burgundy-300" />
              <input
                type="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder={t.hero.searchPlaceholder}
                className="w-full rounded-2xl border border-gold-400/25 bg-burgundy-900/60 py-4 pr-14 pl-5 text-sm text-cream placeholder:text-burgundy-200/50 shadow-2xl shadow-burgundy-950/50 outline-none backdrop-blur-md transition-all duration-300 focus:border-gold-400/60 focus:ring-2 focus:ring-gold-400/25"
              />
            </div>
            <SearchResults query={query} categories={categories} />
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-cream to-transparent" />
    </section>
  );
}
