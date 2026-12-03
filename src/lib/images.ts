import type { Lang } from './translations';

export interface CategoryImages {
  card: string;
  extra: string[];
}

/**
 * Verified Unsplash photo URLs (all checked to return HTTP 200 image/jpeg).
 * Every category gets a distinct primary image plus alternates for its page gallery.
 */
export const categoryImages: Record<string, CategoryImages> = {
  'mens-barber': {
    card: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=80',
    extra: [
      'https://images.unsplash.com/photo-1503951914875-45262b5e7f1b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  'womens-salon': {
    card: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80',
    extra: [
      'https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  'mens-hammam': {
    card: 'https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=1200&q=80',
    extra: [
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  'womens-hammam': {
    card: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=80',
    extra: [
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  'makeup-bridal': {
    card: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=1200&q=80',
    extra: [
      'https://images.unsplash.com/photo-1595959183082-7b570b7e08e2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  'photography-events': {
    card: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    extra: [
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  'wedding-cars': {
    card: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80',
    extra: [
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  accessories: {
    card: 'https://images.unsplash.com/photo-1595475207225-428b62bda831?auto=format&fit=crop&w=1200&q=80',
    extra: [
      'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1200&q=80',
    ],
  },
};

export const groomAccessoriesImage =
  'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=1200&q=80';

export const heroBackdropImage =
  'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=80';

export const packagesImage =
  'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=1200&q=80';

export const mensGroomingPackageImage =
  'https://images.unsplash.com/photo-1607779097040-26e80aa78e66?auto=format&fit=crop&w=1200&q=80';

export const salonInteriorImage =
  'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80';

export const hammamInteriorImage =
  'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1200&q=80';

export function imageUrl(path: string, width = 1200): string {
  return path.replace('w=1200', `w=${width}`);
}

export interface CategoryDisplayNames {
  name: Record<Lang, string>;
  tagline: Record<Lang, string>;
}

export const categoryDisplayNames: Record<string, CategoryDisplayNames> = {
  'mens-barber': {
    name: { ar: 'صالون رجالي', en: "Men's Barber Salon" },
    tagline: { ar: 'أناقة الرجل تبدأ من كرسي الحلاقة', en: "A man's elegance starts at the barber's chair" },
  },
  'womens-salon': {
    name: { ar: 'كوافير حريمي', en: "Women's Hair Salon" },
    tagline: { ar: 'جمالك يستحق عناية استثنائية', en: 'Your beauty deserves exceptional care' },
  },
  'mens-hammam': {
    name: { ar: 'حمام رجالي', en: "Men's Hammam" },
    tagline: { ar: 'استرخاء ملكي يليق بك', en: 'A royal relaxation you deserve' },
  },
  'womens-hammam': {
    name: { ar: 'حمام حريمي', en: "Women's Hammam" },
    tagline: { ar: 'نقاء وعطر من لحظة أولى', en: 'Purity and fragrance from the first moment' },
  },
  'makeup-bridal': {
    name: { ar: 'ميكاب وتجهيز عرائس', en: 'Makeup & Bridal Prep' },
    tagline: { ar: 'ليلة العروسة بأبهى صورة', en: 'The bridal night at its most beautiful' },
  },
  'photography-events': {
    name: { ar: 'سيشن تصوير ومناسبات', en: 'Photography & Events' },
    tagline: { ar: 'لحظاتكم الخالدة تتوَّج بالفن', en: 'Your timeless moments, crowned with art' },
  },
  'wedding-cars': {
    name: { ar: 'تأجير سيارات الزفاف وباقات الأفراح', en: 'Wedding Cars & Packages' },
    tagline: { ar: 'موكب مهيب يليق بالليلة الكبرى', en: 'A majestic convoy for the grand night' },
  },
  accessories: {
    name: { ar: 'إكسسوارات العروسة والعريس', en: 'Bride & Groom Accessories' },
    tagline: { ar: 'تفاصيل صغيرة تصنع الفارق', en: 'Small details that make the difference' },
  },
};

export function categoryNameFor(slug: string, lang: Lang, fallback: string): string {
  return categoryDisplayNames[slug]?.name[lang] ?? fallback;
}

export function categoryTaglineFor(slug: string, lang: Lang, fallback: string): string {
  return categoryDisplayNames[slug]?.tagline[lang] ?? fallback;
}
