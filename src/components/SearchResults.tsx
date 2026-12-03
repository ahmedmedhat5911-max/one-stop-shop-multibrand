import { ArrowLeft, SearchX } from 'lucide-react';
import type { CategoryWithServices } from '@/lib/types';
import { openCategoryPage } from '@/lib/useCatalog';
import { useLanguage } from '@/lib/language';
import { categoryNameFor } from '@/lib/images';

interface SearchResultsProps {
  query: string;
  categories: CategoryWithServices[];
}

export default function SearchResults({ query, categories }: SearchResultsProps) {
  const { lang, t } = useLanguage();

  const results = (() => {
    const q = query.trim();
    if (!q) return [];
    const qLower = q.toLowerCase();
    return categories
      .map((c) => {
        const displayName = categoryNameFor(c.slug, lang, c.name_ar);
        const haystackAr = `${c.name_ar} ${c.tagline_ar} ${c.description_ar} ${c.services.map((s) => `${s.name_ar} ${s.description_ar}`).join(' ')}`;
        const haystackEn = `${displayName.toLowerCase()} ${c.services.map((s) => s.name_ar).join(' ')}`;
        const catMatch = haystackAr.includes(q) || haystackEn.includes(qLower);
        const matchedServices = catMatch
          ? c.services
          : c.services.filter((s) => s.name_ar.includes(q) || s.name_ar.toLowerCase().includes(qLower));
        return matchedServices.length > 0 ? { category: c, displayName, services: matchedServices } : null;
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);
  })();

  const visible = query.trim().length > 0;

  if (!visible) return null;

  return (
    <div className="relative z-10 mx-auto mt-4 max-w-xl">
      <div className="overflow-hidden rounded-2xl border border-gold-400/25 bg-cream text-burgundy-950 shadow-2xl shadow-burgundy-950/40">
        {results.length === 0 ? (
          <div className="flex items-center gap-3 p-5 text-sm text-burgundy-950/60">
            <SearchX className="h-5 w-5 shrink-0 text-burgundy-300" />
            {t.search.noResults}
          </div>
        ) : (
          <ul className="max-h-80 overflow-y-auto">
            {results.map(({ category, displayName, services }) => (
              <li key={category.id} className="border-b border-burgundy-100 last:border-0">
                <button
                  onClick={() => {
                    openCategoryPage(category.slug);
                  }}
                  className="flex w-full items-center gap-3 p-4 text-right transition-colors hover:bg-gold-400/10"
                >
                  <SearchIcon />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-burgundy-900">{displayName}</p>
                    <p className="truncate text-[11px] text-burgundy-950/55">
                      {services.length} {t.search.matchingServices} — {services.slice(0, 2).map((s) => s.name_ar).join('، ')}
                    </p>
                  </div>
                  <ArrowLeft className="h-4 w-4 shrink-0 text-gold-600" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg className="h-4 w-4 shrink-0 text-gold-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" strokeLinecap="round" />
    </svg>
  );
}
