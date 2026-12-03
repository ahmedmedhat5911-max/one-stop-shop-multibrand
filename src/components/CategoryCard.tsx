import { ArrowLeft } from 'lucide-react';
import type { CategoryWithServices } from '@/lib/types';
import { CategoryIcon } from '@/lib/serviceUtils';

interface CategoryCardProps {
  category: CategoryWithServices;
  index: number;
  onSelect: (category: CategoryWithServices) => void;
}

export default function CategoryCard({ category, index, onSelect }: CategoryCardProps) {
  const minPrice = Math.min(...category.services.map((s) => Number(s.price_from)));

  return (
    <button
      onClick={() => onSelect(category)}
      style={{ animationDelay: `${index * 70}ms` }}
      className="card-premium animate-fade-up group text-right hover:-translate-y-2 hover:shadow-2xl hover:shadow-burgundy-900/20"
    >
      <div className={`relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br ${category.gradient}`}>
        <div className="pattern-bg absolute inset-0 opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-burgundy-950/70 via-transparent to-transparent" />
        <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-gold-400/40 bg-burgundy-950/50 shadow-2xl backdrop-blur-sm transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
          <CategoryIcon name={category.icon} className="h-9 w-9 text-gold-300" />
        </div>
        <span className="absolute top-4 left-4 rounded-full bg-gold-400/90 px-3 py-1 text-[11px] font-bold text-burgundy-950">
          {category.services.length} خدمات
        </span>
      </div>

      <div className="p-6">
        <h3 className="font-display text-xl font-bold text-burgundy-900 transition-colors group-hover:text-burgundy-600">
          {category.name_ar}
        </h3>
        <p className="mt-1 text-xs font-medium text-gold-600">{category.tagline_ar}</p>
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-burgundy-950/65">
          {category.description_ar}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-burgundy-100 pt-4">
          <span className="text-xs font-bold text-burgundy-700">
            يبدأ من {minPrice.toLocaleString('ar-EG')} ر.س
          </span>
          <span className="flex items-center gap-1.5 text-xs font-bold text-gold-600 transition-all duration-300 group-hover:gap-3 group-hover:text-burgundy-600">
            استعرض الخدمات
            <ArrowLeft className="h-4 w-4" />
          </span>
        </div>
      </div>
    </button>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="card-premium">
      <div className="h-44 animate-pulse bg-burgundy-100" />
      <div className="space-y-3 p-6">
        <div className="h-5 w-2/3 animate-pulse rounded bg-burgundy-100" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-burgundy-100" />
        <div className="h-3 w-full animate-pulse rounded bg-burgundy-100" />
        <div className="h-3 w-3/4 animate-pulse rounded bg-burgundy-100" />
      </div>
    </div>
  );
}

