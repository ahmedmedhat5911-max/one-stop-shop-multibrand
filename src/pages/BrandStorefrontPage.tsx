import { useEffect, useState } from 'react';
import { ArrowRight, ArrowLeft, Instagram, Facebook, Phone, MessageCircle, Sparkles } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Brand, Category, CategoryWithServices, Service } from '@/lib/types';
import CategoryPage from '@/components/CategoryPage';

export default function BrandStorefrontPage({ slug }: { slug: string }) {
  const [brand, setBrand] = useState<Brand | null>(null);
  const [categories, setCategories] = useState<CategoryWithServices[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<CategoryWithServices | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!brand) return;
    const previousTitle = document.title;
    const descriptionMeta = document.querySelector('meta[name="description"]');
    const previousDescription = descriptionMeta?.getAttribute('content') ?? null;
    document.title = `${brand.name} | ONE STOP SHOP`;
    descriptionMeta?.setAttribute('content', `${brand.name} - ${brand.description || 'اكتشف الأقسام والخدمات وتواصل مع البراند بسهولة.'}`);
    return () => {
      document.title = previousTitle;
      if (descriptionMeta && previousDescription !== null) descriptionMeta.setAttribute('content', previousDescription);
    };
  }, [brand]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data: brandData, error: brandError } = await supabase.from('brands').select('*').eq('slug', slug).eq('status', 'active').maybeSingle();
      if (!alive) return;
      if (brandError || !brandData) { setError('البراند غير موجود أو غير متاح حالياً.'); setLoading(false); return; }
      const [cats, services] = await Promise.all([
        supabase.from('categories').select('*').eq('brand_id', brandData.id).eq('is_active', true).order('sort_order'),
        supabase.from('services').select('*').eq('brand_id', brandData.id).eq('is_active', true).order('sort_order'),
      ]);
      if (!alive) return;
      if (cats.error || services.error) setError('تعذر تحميل كتالوج البراند.');
      setBrand(brandData as Brand);
      const categoryRows = (cats.data ?? []) as Category[];
      const serviceRows = (services.data ?? []) as Service[];
      setCategories(categoryRows.map((category) => ({ ...category, services: serviceRows.filter((service) => service.category_id === category.id) })));
      setLoading(false);
    })();
    return () => { alive = false; };
  }, [slug]);

  if (loading) return <div className="grid min-h-screen place-items-center bg-[#f7f1e8] text-stone-500">جارٍ تحميل صفحة البراند…</div>;
  if (error || !brand) return <div dir="rtl" className="grid min-h-screen place-items-center bg-[#f7f1e8] p-6 text-center"><div><p className="text-lg font-bold">{error || 'البراند غير متاح'}</p><a href="#" className="mt-5 inline-block text-sm font-bold text-amber-700">العودة إلى المنصة</a></div></div>;
  if (selectedCategory) return <div dir="rtl" style={{ ['--brand-primary' as string]: brand.theme?.primary ?? '#651b2b', ['--brand-accent' as string]: brand.theme?.secondary ?? '#d4af37' } as React.CSSProperties}><div className="bg-[#21151c] px-4 py-3 text-white"><button onClick={() => setSelectedCategory(null)} className="inline-flex items-center gap-2 text-sm text-amber-200"><ArrowRight size={16}/> العودة إلى {brand.name}</button></div><CategoryPage category={selectedCategory} onBack={() => setSelectedCategory(null)}/></div>;

  const primary = brand.theme?.primary ?? '#651b2b';
  const accent = brand.theme?.secondary ?? '#d4af37';
  const pageContent = brand.page_content ?? {};
  const heroTagline = typeof pageContent.hero_tagline === 'string' && pageContent.hero_tagline.trim() ? pageContent.hero_tagline : 'BRAND EXPERIENCE';
  const aboutTitle = typeof pageContent.about_title === 'string' && pageContent.about_title.trim() ? pageContent.about_title : 'من نحن';
  const footerNote = typeof pageContent.footer_note === 'string' ? pageContent.footer_note : '';
  const heroBackground = typeof pageContent.hero_background === 'string' ? pageContent.hero_background : primary;
  const heroTextColor = typeof pageContent.hero_text_color === 'string' ? pageContent.hero_text_color : '#ffffff';
  const pageBackground = typeof pageContent.page_background === 'string' ? pageContent.page_background : '#f7f1e8';
  const cardBackground = typeof pageContent.card_background === 'string' ? pageContent.card_background : '#ffffff';
  const footerBackground = typeof pageContent.footer_background === 'string' ? pageContent.footer_background : '#21151c';
  const sectionTitle = typeof pageContent.section_title === 'string' && pageContent.section_title.trim() ? pageContent.section_title : 'الأقسام والخدمات';
  const sectionDescription = typeof pageContent.section_description === 'string' ? pageContent.section_description : 'اختر القسم لاستعراض التفاصيل والخدمات المتاحة.';
  const phoneHref = brand.phone?.replace(/[^\d+]/g, '') ?? '';
  return (
    <div dir="rtl" className="min-h-screen text-stone-900" style={{ backgroundColor: pageBackground, ['--brand-primary' as string]: primary, ['--brand-accent' as string]: accent } as React.CSSProperties}>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#21151c]/95 text-white backdrop-blur"><div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6"><a href="#" className="text-xs text-stone-300">ONE STOP SHOP</a><a href="#" className="text-xs font-bold text-amber-200">كل البراندات</a></div></header>
      <section className="relative overflow-hidden px-4 py-20 text-white sm:py-28" style={{ background: heroBackground }}>
        {brand.cover_url && <img src={brand.cover_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20"/>}<div className="absolute inset-0 bg-gradient-to-l from-black/30 to-transparent"/><div className="relative mx-auto max-w-5xl text-center" style={{ color: heroTextColor }}>
          {brand.logo_url ? <img src={brand.logo_url} alt={brand.name} className="mx-auto mb-6 h-24 w-24 rounded-3xl border border-white/30 bg-white object-cover shadow-xl"/> : <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border border-white/30 bg-white/10 text-4xl font-black" style={{ color: accent }}>{brand.name.slice(0, 1)}</div>}
          <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em]" style={{ color: accent }}><Sparkles size={14}/> {heroTagline}</p><h1 className="mt-4 text-4xl font-black sm:text-6xl">{brand.name}</h1>{brand.description && <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 sm:text-lg" style={{ color: heroTextColor, opacity: 0.86 }}>{brand.description}</p>}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{brand.phone && <a href={`tel:${phoneHref}`} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-stone-900"><Phone size={16}/> اتصال</a>}{brand.whatsapp && <a href={`https://wa.me/${brand.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-stone-950" style={{ background: accent }}><MessageCircle size={16}/> واتساب</a>}{brand.social_links?.instagram && <a href={brand.social_links.instagram} target="_blank" rel="noreferrer" className="rounded-full border border-white/30 p-3"><Instagram size={17}/></a>}{brand.social_links?.facebook && <a href={brand.social_links.facebook} target="_blank" rel="noreferrer" className="rounded-full border border-white/30 p-3"><Facebook size={17}/></a>}</div>
        </div></section>
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {pageContent.show_stats !== false && (
        <div className="mb-9 grid gap-4 rounded-[28px] border border-stone-200 bg-white p-5 shadow-sm sm:grid-cols-3 sm:p-7">
          <div className="text-center"><b className="block text-2xl font-black" style={{ color: primary }}>{categories.length.toLocaleString('ar-EG')}</b><span className="mt-1 block text-xs text-stone-500">قسم متاح</span></div>
          <div className="border-y border-stone-100 py-4 text-center sm:border-x sm:border-y-0 sm:py-0"><b className="block text-2xl font-black" style={{ color: primary }}>{categories.reduce((total, category) => total + category.services.length, 0).toLocaleString('ar-EG')}</b><span className="mt-1 block text-xs text-stone-500">خدمة وباقة</span></div>
          <div className="text-center"><b className="block text-2xl font-black" style={{ color: primary }}>{brand.phone || brand.whatsapp ? 'متاح' : '—'}</b><span className="mt-1 block text-xs text-stone-500">التواصل مع البراند</span></div>
        </div>
        )}
        {typeof pageContent.about_text === 'string' && pageContent.about_text.trim() && (
          <section className="mb-12 rounded-[28px] border border-stone-200 bg-white px-6 py-9 text-center shadow-sm sm:px-12">
            <p className="text-xs font-black tracking-[0.22em]" style={{ color: primary }}>OUR STORY</p>
            <h2 className="mt-3 text-2xl font-black sm:text-3xl">{aboutTitle}</h2>
            <p className="mx-auto mt-4 max-w-3xl whitespace-pre-line text-sm leading-8 text-stone-600">{pageContent.about_text}</p>
          </section>
        )}
        <div className="mb-9 text-center"><p className="text-xs font-black tracking-[0.25em]" style={{ color: primary }}>EXPLORE</p><h2 className="mt-3 text-3xl font-black">{sectionTitle}</h2><p className="mt-3 text-sm text-stone-500">{sectionDescription}</p></div>
        {pageContent.show_categories === false ? null : categories.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{categories.map((category) => (
          <button key={category.id} onClick={() => setSelectedCategory(category)} className="group overflow-hidden rounded-3xl border border-stone-200 text-right shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl" style={{ backgroundColor: cardBackground }}>
            <div className="relative h-40 overflow-hidden" style={{ background: `linear-gradient(135deg, ${primary}, #21151c)` }}>
              {category.image_url ? <img src={category.image_url} alt={category.name_ar} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" onError={(event) => { event.currentTarget.style.display = 'none'; }}/> : <div className="flex h-full items-center justify-center text-white/80"><Sparkles size={34}/></div>}
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent"/>
              <span className="absolute bottom-3 right-4 rounded-full border border-white/30 bg-black/25 px-3 py-1 text-[11px] font-bold text-white backdrop-blur">{category.services.length} خدمة</span>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl text-white" style={{ background: primary }}><Sparkles size={19}/></span>
                <span className="rounded-full px-3 py-1 text-[11px] font-bold" style={{ background: `${accent}25`, color: primary }}>{category.services.length} خدمة</span>
              </div>
              <h3 className="mt-5 text-xl font-black">{category.name_ar}</h3>
              <p className="mt-2 text-xs font-bold" style={{ color: primary }}>{category.tagline_ar}</p>
              <p className="mt-3 line-clamp-2 text-sm leading-6 text-stone-500">{category.description_ar}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold" style={{ color: primary }}>استكشف القسم <ArrowLeft size={16} className="transition group-hover:-translate-x-1"/></span>
            </div>
          </button>
        ))}</div> : <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center text-stone-500">سيتم إضافة أقسام هذا البراند قريباً.</div>}
      </main>
      <section className="border-t border-stone-200 px-4 py-12 sm:px-6" style={{ backgroundColor: pageBackground }}><div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-right"><div><p className="text-xs font-black tracking-[.2em]" style={{ color: primary }}>STAY CONNECTED</p><h2 className="mt-2 text-xl font-black">جاهز تبدأ تجربتك مع {brand.name}؟</h2><p className="mt-2 text-sm text-stone-500">تواصل مباشرة مع البراند للاستفسار عن التفاصيل والمواعيد.</p></div><div className="flex flex-wrap justify-center gap-3">{brand.phone && <a href={`tel:${phoneHref}`} className="rounded-xl px-5 py-3 text-sm font-bold text-white" style={{ background: primary }}>اتصل الآن</a>}{brand.whatsapp && <a href={`https://wa.me/${brand.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="rounded-xl px-5 py-3 text-sm font-bold" style={{ background: accent, color: '#24151d' }}>راسلنا واتساب</a>}</div></div></section>
      <footer className="px-4 py-8 text-center text-xs text-stone-300" style={{ backgroundColor: footerBackground }}><p className="font-bold text-amber-200">{brand.name}</p><p className="mt-2">جزء من منصة ONE STOP SHOP</p>{footerNote && <p className="mx-auto mt-3 max-w-2xl leading-7 text-stone-400">{footerNote}</p>}<a href="#" className="mt-3 inline-block text-amber-200">اكتشف براندات أخرى</a></footer>
    </div>
  );
}
