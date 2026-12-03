import { ArrowLeft, Package } from 'lucide-react';
import type { CategoryWithServices, Service } from '@/lib/types';
import { openCategoryPage } from '@/lib/useCatalog';
import { useLanguage } from '@/lib/language';
import { categoryImages, categoryNameFor } from '@/lib/images';
import SmartImage from './SmartImage';

interface FeaturedPackagesProps {
  categories: CategoryWithServices[];
  loading: boolean;
}

export default function FeaturedPackages({ categories, loading }: FeaturedPackagesProps) {
  const { lang, t } = useLanguage();

  const packages: Array<{ service: Service; category: CategoryWithServices }> = categories.flatMap((c) =>
    c.services
      .filter((s) => s.is_package)
      .slice(0, 1)
      .map((service) => ({ service, category: c }))
  );

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-burgundy-100/60 to-cream py-20 sm:py-24">
      <div className="container-premium">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.3em] text-gold-600">
            <Package className="h-3.5 w-3.5" />
            {t.packages.eyebrow}
          </p>
          <h2 className="mt-4 font-display text-3xl font-bold text-burgundy-900 sm:text-4xl">
            {t.packages.title}
          </h2>
          <div className="gold-line mx-auto mt-6" />
          <p className="mt-6 text-sm leading-7 text-burgundy-950/65 sm:text-base">
            {t.packages.subtitle}
          </p>
        </div>

        {loading ? (
          <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card-premium">
                <div className="aspect-video animate-pulse bg-burgundy-100" />
                <div className="space-y-3 p-6">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-burgundy-100" />
                  <div className="h-3 w-full animate-pulse rounded bg-burgundy-100" />
                  <div className="h-3 w-3/4 animate-pulse rounded bg-burgundy-100" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {packages.map(({ service, category }, i) => {
                const name = categoryNameFor(category.slug, lang, category.name_ar);
                const images = categoryImages[category.slug];
                return (
                  <article
                    key={service.id}
                    style={{ animationDelay: `${i * 70}ms` }}
                    className="card-premium animate-fade-up group flex flex-col hover:-translate-y-2 hover:shadow-2xl hover:shadow-burgundy-900/20"
                  >
                    <button
                      onClick={() => openCategoryPage(category.slug)}
                      className="relative block aspect-video w-full overflow-hidden"
                      aria-label={service.name_ar}
                    >
                      <div className="h-full w-full transition-transform duration-700 group-hover:scale-110">
                        <SmartImage
                          src={images?.extra?.[0] ?? images?.card ?? ''}
                          fallbackSrc={images?.card}
                          alt={`${t.packages.packageLabel} — ${name}`}
                        />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-burgundy-950/70 via-transparent to-transparent" />
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-gold-400/95 px-3 py-1 text-[10px] font-bold text-burgundy-950 shadow">
                        <Package className="h-3 w-3" />
                        {t.packages.packageLabel} {name}
                      </span>
                    </button>

                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-bold text-burgundy-900">{service.name_ar}</h3>
                      <p className="mt-2 line-clamp-2 flex-1 text-xs leading-6 text-burgundy-950/60">
                        {service.description_ar}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-burgundy-100 pt-3">
                        <div>
                          <p className="text-[10px] font-medium text-burgundy-950/50">{t.packages.illustrativePrice}</p>
                          <p className="text-sm font-bold text-burgundy-700">
                            {Number(service.price_from).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')} {t.categories.currency}
                          </p>
                        </div>
                        <button
                          onClick={() => openCategoryPage(category.slug)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-600 transition-all duration-300 hover:gap-3 hover:text-burgundy-600"
                        >
                          {t.packages.details}
                          <ArrowLeft className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <p className="mt-8 text-center text-[11px] text-burgundy-950/45">{t.packages.priceNote}</p>
          </>
        )}
      </div>
    </section>
  );
}
