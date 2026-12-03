import type { Category } from '@/lib/types';
import { CategoryIcon } from '@/lib/serviceUtils';

interface CategoryImageProps {
  category: Category;
  className?: string;
}

/**
 * Renders the category photo when one is set (categories.image_url),
 * otherwise a consistent branded artwork placeholder with the same framing.
 */
export default function CategoryImage({ category, className }: CategoryImageProps) {
  if (category.image_url) {
    return (
      <img
        src={category.image_url}
        alt={category.name_ar}
        loading="lazy"
        className={`h-full w-full object-cover ${className ?? ''}`}
      />
    );
  }

  return (
    <div className={`relative h-full w-full overflow-hidden bg-gradient-to-br ${category.gradient} ${className ?? ''}`}>
      <div className="pattern-bg absolute inset-0 opacity-50" />
      <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full border border-gold-400/20" />
      <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full border border-gold-400/15" />
      <div className="absolute -left-16 -bottom-16 h-52 w-52 rounded-full border border-gold-400/15" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-gold-400/40 bg-burgundy-950/50 shadow-2xl backdrop-blur-sm">
          <CategoryIcon name={category.icon} className="h-9 w-9 text-gold-300" />
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-burgundy-950/70 to-transparent" />
    </div>
  );
}
