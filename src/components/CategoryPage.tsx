import { ArrowRight, CalendarCheck, Clock, Package, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CategoryWithServices, Service } from '@/lib/types';
import BookingForm from './BookingForm';
import { CategoryIcon } from '@/lib/serviceUtils';
import { useLanguage } from '@/lib/language';
import { categoryImages, categoryNameFor, categoryTaglineFor } from '@/lib/images';
import SmartImage from './SmartImage';

interface CategoryPageProps {
  category: CategoryWithServices;
  onBack: () => void;
}

type Phase = { kind: 'browsing' } | { kind: 'details'; service: Service } | { kind: 'booking'; service: Service };

export default function CategoryPage({ category, onBack }: CategoryPageProps) {
  const [phase, setPhase] = useState<Phase>({ kind: 'browsing' });
  const [detailImage, setDetailImage] = useState<string | null>(null);
  const { lang, t } = useLanguage();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [category.slug]);

  const name = categoryNameFor(category.slug, lang, category.name_ar);
  const tagline = categoryTaglineFor(category.slug, lang, category.tagline_ar);
  const images = categoryImages[category.slug];
  const heroImage = category.image_url || images?.card || '';

  return (
    <div className="min-h-screen bg-cream">
      <section className={`relative overflow-hidden bg-gradient-to-br pb-16 pt-28 sm:pt-32 ${category.gradient}`}>
        <div className="pattern-bg absolute inset-0 opacity-50" />
        <div className="absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-gold-500/10 blur-3xl" />
        <div className="container-premium relative">
          <button
            onClick={onBack}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-burgundy-950/30 px-4 py-2 text-xs font-bold text-gold-300 backdrop-blur-sm transition-colors hover:bg-gold-400/10"
          >
            <ArrowRight className="h-4 w-4" />
            {t.categoryPage.back}
          </button>

          <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-center">
            <div className="relative h-40 w-40 shrink-0 overflow-hidden rounded-3xl shadow-2xl ring-1 ring-gold-400/40 sm:h-48 sm:w-48">
              <SmartImage src={heroImage} fallbackSrc={images?.extra?.[0]} alt={name} />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gold-400/40 bg-burgundy-950/40">
                  <CategoryIcon name={category.icon} className="h-5 w-5 text-gold-300" />
                </div>
                <h1 className="font-display text-2xl font-bold text-cream sm:text-4xl">{name}</h1>
              </div>
              <p className="mt-3 text-sm font-medium text-gold-300">{tagline}</p>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-burgundy-100/80">{category.description_ar}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container-premium">
          <h2 className="font-display text-2xl font-bold text-burgundy-900">{t.categoryPage.servicesTitle}</h2>
          <div className="gold-line mt-4 !ml-0 bg-gradient-to-l from-transparent via-gold-400 to-transparent" />

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {category.services.map((s, i) => {
              const hasDiscount = s.price_before != null && s.sale_price != null && Number(s.price_before) > Number(s.sale_price);
              const displayPrice = hasDiscount ? Number(s.sale_price) : Number(s.price_from);
              const unavailable = s.availability_status === 'reserved' || s.availability_status === 'temporarily_unavailable';
              return (
                <article
                  key={s.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`عرض تفاصيل ${s.name_ar}`}
                  onClick={() => { setDetailImage(s.image_urls?.[0] || null); setPhase({ kind: 'details', service: s }); }}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setDetailImage(s.image_urls?.[0] || null); setPhase({ kind: 'details', service: s }); } }}
                  style={{ animationDelay: `${i * 60}ms` }}
                  className="card-premium animate-fade-up flex cursor-pointer flex-col gap-4 p-5 transition hover:-translate-y-1 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-gold-500 sm:flex-row sm:items-center"
                >
                  <div className="h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-burgundy-100 to-gold-100 sm:h-32 sm:w-36">
                    {s.image_urls?.[0] ? <img src={s.image_urls[0]} alt={s.name_ar} loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center px-3 text-center text-xs font-bold text-burgundy-700">صورة الخدمة</div>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-burgundy-900">{s.name_ar}</h3>
                      {s.is_package && <span className="inline-flex items-center gap-1 rounded-full bg-gold-400/15 px-2.5 py-0.5 text-[10px] font-bold text-gold-600"><Package className="h-3 w-3" />{t.categoryPage.package}</span>}
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-6 text-burgundy-950/60">{s.description_ar}</p>
                    {s.availability_status === 'reserved' && <span className="mt-2 inline-flex w-fit rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800">محجوز</span>}
                    {s.availability_status === 'temporarily_unavailable' && <span className="mt-2 inline-flex w-fit rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">غير متاح مؤقتاً</span>}
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium text-burgundy-950/60">
                      {hasDiscount && <span className="text-burgundy-950/40 line-through">{Number(s.price_before).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')} {t.categories.currency}</span>}
                      <span className="text-base font-black text-burgundy-800">{displayPrice.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')} {t.categories.currency}</span>
                      {s.duration_minutes && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{s.duration_minutes} {t.categoryPage.durationMin}</span>}
                    </div>
                    <span className="mt-2 inline-block text-[11px] font-bold text-amber-700">اضغط لعرض التفاصيل والصور</span>
                  </div>
                  <button
                    type="button"
                    disabled={unavailable}
                    onClick={(e) => { e.stopPropagation(); setPhase({ kind: 'booking', service: s }); }}
                    className="btn-gold shrink-0 !px-5 !py-2.5 !text-xs disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    {s.availability_status === 'reserved' ? 'محجوز' : s.availability_status === 'temporarily_unavailable' ? 'غير متاح مؤقتاً' : t.categoryPage.bookNow}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {phase.kind === 'details' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-burgundy-950/75 p-0 backdrop-blur-sm sm:items-center sm:p-5" onClick={() => setPhase({ kind: 'browsing' })}>
          <div className="animate-fade-up flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-cream shadow-2xl sm:rounded-3xl" role="dialog" aria-modal="true" aria-label={phase.service.name_ar} onClick={(e) => e.stopPropagation()}>
            <div className={`relative flex items-center gap-3 bg-gradient-to-l p-4 ${category.gradient}`}>
              <div className="pattern-bg absolute inset-0 opacity-40" />
              <h2 className="relative flex-1 font-display text-lg font-bold text-cream sm:text-xl">{phase.service.name_ar}</h2>
              <button type="button" onClick={() => setPhase({ kind: 'browsing' })} className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/30 text-gold-300 hover:bg-gold-400/10" aria-label="إغلاق"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 sm:p-7">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <div className="flex h-64 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-burgundy-100 to-gold-100 sm:h-80">
                    {detailImage ? <img src={detailImage} alt={phase.service.name_ar} className="h-full w-full object-contain" /> : <span className="text-sm font-bold text-burgundy-700">لا توجد صورة مضافة</span>}
                  </div>
                  {(phase.service.image_urls?.length ?? 0) > 1 && <div className="mt-3 flex flex-wrap gap-2">{phase.service.image_urls?.map((url, index) => <button type="button" key={url} onClick={() => setDetailImage(url)} className={`h-16 w-16 overflow-hidden rounded-xl border-2 ${detailImage === url ? 'border-amber-500' : 'border-transparent'}`} aria-label={`عرض الصورة ${index + 1}`}><img src={url} alt="" className="h-full w-full object-cover" /></button>)}</div>}
                </div>
                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-2xl font-black text-burgundy-900">{phase.service.name_ar}</h3>
                    {phase.service.is_package && <span className="rounded-full bg-gold-400/20 px-3 py-1 text-xs font-bold text-gold-700">باقة</span>}
                  </div>
                  <div className="mt-5 rounded-2xl border border-gold-300/60 bg-white p-4">
                    <p className="text-xs font-bold text-burgundy-950/50">السعر</p>
                    {phase.service.price_before != null && phase.service.sale_price != null && Number(phase.service.price_before) > Number(phase.service.sale_price) && <p className="mt-1 text-sm text-stone-400 line-through">{Number(phase.service.price_before).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')} {t.categories.currency}</p>}
                    <p className="mt-1 text-3xl font-black text-burgundy-800">{Number(phase.service.sale_price ?? phase.service.price_from).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')} <span className="text-base">{t.categories.currency}</span></p>
                  </div>
                  {phase.service.availability_status === 'reserved' && <span className="mt-4 w-fit rounded-full bg-blue-100 px-3 py-2 text-sm font-bold text-blue-800">محجوز</span>}
                  {phase.service.availability_status === 'temporarily_unavailable' && <span className="mt-4 w-fit rounded-full bg-orange-100 px-3 py-2 text-sm font-bold text-orange-800">غير متاح مؤقتاً</span>}
                  {phase.service.duration_minutes && <p className="mt-4 flex items-center gap-2 text-sm text-burgundy-800"><Clock className="h-4 w-4" />المدة: {phase.service.duration_minutes} دقيقة</p>}
                  <div className="mt-5"><h4 className="font-bold text-burgundy-900">تفاصيل الخدمة</h4><p className="mt-2 whitespace-pre-wrap text-sm leading-8 text-burgundy-950/75">{phase.service.description_ar || 'لا توجد تفاصيل إضافية.'}</p></div>
                  <button type="button" disabled={phase.service.availability_status === 'reserved' || phase.service.availability_status === 'temporarily_unavailable'} onClick={() => setPhase({ kind: 'booking', service: phase.service })} className="btn-gold mt-7 w-full justify-center disabled:cursor-not-allowed disabled:opacity-50">
                    <CalendarCheck className="h-4 w-4" />{phase.service.availability_status === 'reserved' ? 'محجوز' : phase.service.availability_status === 'temporarily_unavailable' ? 'غير متاح مؤقتاً' : t.categoryPage.bookNow}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {phase.kind === 'booking' && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-burgundy-950/70 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={() => setPhase({ kind: 'browsing' })}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-up flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-cream shadow-2xl sm:rounded-3xl"
            role="dialog"
            aria-modal="true"
          >
            <div className={`relative flex items-center gap-3 bg-gradient-to-l p-5 ${category.gradient}`}>
              <div className="pattern-bg absolute inset-0 opacity-40" />
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-gold-400/40 bg-burgundy-950/50">
                <CategoryIcon name={category.icon} className="h-5 w-5 text-gold-300" />
              </div>
              <p className="relative flex-1 truncate font-display font-bold text-cream">{name}</p>
              <button
                onClick={() => setPhase({ kind: 'browsing' })}
                className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-400/30 text-gold-300 transition-colors hover:bg-gold-400/10"
                aria-label={t.booking.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <BookingForm service={phase.service} onDone={() => setPhase({ kind: 'browsing' })} />
            </div>
          </div>
        </div>
      )}

      {phase.kind === 'browsing' && (
        <div className="border-t border-burgundy-100 bg-white py-10">
          <div className="container-premium flex justify-center">
            <button onClick={onBack} className="btn-outline-gold !border-burgundy-300 !text-burgundy-800">
              <ArrowRight className="h-4 w-4" />
              {t.categoryPage.back}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
