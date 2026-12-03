import { ArrowLeft, SearchX } from 'lucide-react';
import type { CategoryWithServices } from '@/lib/types';
import { openCategoryPage } from '@/lib/useCatalog';
import { useLanguage } from '@/lib/language';
import { categoryImages, categoryNameFor, categoryTaglineFor } from '@/lib/images';
import SmartImage from './SmartImage';
import { CategoryCardSkeleton } from './CategoryCard';

interface CategoryGridProps {
  categories: CategoryWithServices[];
  loading: boolean;
  error: boolean;
}

export default function CategoryGrid({ categories, loading, error }: CategoryGridProps) {
  const { lang, t } = useLanguage();

  return (
    <section id="categories" className="relative py-20 sm:py-24">
      <div className="container-premium">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.3em] text-gold-600">{t.categories.eyebrow}</p>
          <h2 className="mt-4 font-display text-3xl font-bold text-burgundy-900 sm:text-4xl">
            {t.categories.title}
          </h2>
          <div className="gold-line mx-auto mt-6" />
          <p className="mt-6 text-sm leading-7 text-burgundy-950/65 sm:text-base">
            {t.categories.subtitle}
          </p>
        </div>

        {error && (
          <div className="mx-auto mt-12 max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
            {t.categories.loadError}
          </div>
        )}

        {loading ? (
          <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <CategoryCardSkeleton key={i} />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="mx-auto mt-14 flex max-w-md flex-col items-center rounded-3xl border border-burgundy-100 bg-white p-10 text-center shadow-sm">
            <SearchX className="h-12 w-12 text-burgundy-300" />
            <h3 className="mt-4 font-display text-xl font-bold text-burgundy-900">{t.categories.noResultsTitle}</h3>
            <p className="mt-2 text-sm text-burgundy-950/60">
              {t.categories.noResultsDesc} {t.categories.searchSuggestion}
            </p>
          </div>
        ) : (
          <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((c, i) => {
              const name = categoryNameFor(c.slug, lang, c.name_ar);
              const tagline = categoryTaglineFor(c.slug, lang, c.tagline_ar);
              const images = categoryImages[c.slug];
              return (
                <article
                  key={c.id}
                  style={{ animationDelay: `${i * 70}ms` }}
                  className="card-premium animate-fade-up group flex flex-col hover:-translate-y-2 hover:shadow-2xl hover:shadow-burgundy-900/20"
                >
                  <button
                    onClick={() => openCategoryPage(c.slug)}
                    className="relative block aspect-[4/3] w-full overflow-hidden text-right"
                    aria-label={name}
                  >
                    <div className="h-full w-full transition-transform duration-700 group-hover:scale-110">
                      <SmartImage
                        src={images?.card ?? ''}
                        fallbackSrc={images?.extra?.[0]}
                        alt={name}
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-burgundy-950/60 via-transparent to-transparent" />
                    <span className="absolute top-4 left-4 rounded-full bg-gold-400/90 px-3 py-1 text-[11px] font-bold text-burgundy-950 shadow-md">
                      {c.services.length} {t.categories.servicesCount}
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-bold text-burgundy-900 transition-colors group-hover:text-burgundy-600">
                      {name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-gold-600">{tagline}</p>
                    <p className="mt-3 line-clamp-2 flex-1 text-sm leading-6 text-burgundy-950/65">
                      {c.description_ar}
                    </p>

                    <button
                      onClick={() => openCategoryPage(c.slug)}
                      className="mt-5 inline-flex items-center justify-between gap-2 rounded-full border border-gold-400/50 px-5 py-2.5 text-xs font-bold text-gold-600 transition-all duration-300 hover:bg-gradient-to-l hover:from-gold-300 hover:to-gold-500 hover:text-burgundy-950 hover:shadow-lg hover:shadow-gold-500/30"
                    >
                      {t.categories.discover}
                      <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
