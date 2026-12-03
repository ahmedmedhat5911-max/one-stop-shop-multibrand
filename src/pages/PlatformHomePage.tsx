import { useEffect, useState } from 'react';
import { ArrowLeft, Building2, Layers3, ShieldCheck, Sparkles } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Brand } from '@/lib/types';

export default function PlatformHomePage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
   supabase
  .from('brands')
  .select('*')
  .eq('status', 'active')
  .neq('slug', 'one-stop-shop')
  .order('created_at', { ascending: true })
      .then(({ data, error: queryError }) => {
        if (!alive) return;
        if (queryError) {
          console.error('Failed to load brands:', queryError);
          setError(`تعذر تحميل البراندات: ${queryError.message}${queryError.code ? ` (كود: ${queryError.code})` : ''}`);
        } else {
          setBrands((data ?? []) as Brand[]);
        }
        setLoading(false);
      });
    return () => { alive = false; };
  }, []);

  return (
    <div dir="rtl" className="min-h-screen bg-[#f7f1e8] text-[#25171d]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#21151c]/95 text-white backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <a href="#" className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-300/40 bg-amber-300/10 text-amber-300"><Sparkles size={21}/></span><span><b className="block tracking-wider">ONE STOP SHOP</b><small className="text-xs text-stone-300">منصة البراندات والخدمات</small></span></a>
          <a href="#/admin" className="rounded-xl border border-amber-300/40 px-4 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-300/10">بوابة الشركاء والإدارة</a>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#21151c] px-4 pb-24 pt-20 text-center text-white sm:pb-32 sm:pt-28">
        <div className="pointer-events-none absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 15% 20%, #b78a39 0, transparent 28%), radial-gradient(circle at 85% 70%, #762b43 0, transparent 30%)' }}/>
        <div className="relative mx-auto max-w-4xl"><p className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-xs font-bold tracking-widest text-amber-200"><Sparkles size={14}/> وجهتك الواحدة لعالم من الاختيارات</p><h1 className="mt-7 text-4xl font-black leading-tight sm:text-6xl">كل براند له <span className="text-amber-300">هويته الخاصة</span></h1><p className="mx-auto mt-6 max-w-2xl text-sm leading-8 text-stone-300 sm:text-lg">اكتشف الشركات ومقدمي الخدمات والمنتجات في منصة واحدة. تجربة مستقلة لكل براند، مع سهولة الوصول والتواصل والطلب.</p><a href="#brands" className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-l from-amber-200 to-amber-400 px-7 py-3.5 text-sm font-black text-[#21151c] shadow-lg shadow-amber-900/20">استكشف البراندات <ArrowLeft size={17}/></a></div>
      </section>

      <main id="brands" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-xs font-black tracking-[0.25em] text-amber-700">OUR BRANDS</p><h2 className="mt-3 text-3xl font-black sm:text-4xl">تصفّح البراندات</h2><p className="mt-3 text-sm text-stone-600">كل صفحة تعرض خدمات ومنتجات وطرق تواصل البراند نفسه.</p></div><div className="flex items-center gap-2 text-xs text-stone-500"><Building2 size={16}/>{brands.length} براند متاح</div></div>
        {loading ? <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center text-stone-500">جارٍ تحميل البراندات…</div> : error ? <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div> : brands.length === 0 ? <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center"><Layers3 className="mx-auto text-stone-300" size={38}/><h3 className="mt-4 text-xl font-bold">قريباً: برانداتنا</h3><p className="mt-2 text-sm text-stone-500">سيتم عرض البراندات المنشورة هنا.</p></div> : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{brands.map((brand) => <a key={brand.id} href={`#/brand/${brand.slug}`} className="group overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"><div className="relative h-48 overflow-hidden bg-stone-200">{brand.cover_url ? <img src={brand.cover_url} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/> : <div className="h-full w-full" style={{ background: `linear-gradient(135deg, ${brand.theme?.primary ?? '#651b2b'}, #21151c)` }}/>}<div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent"/><div className="absolute bottom-4 right-5 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/80 bg-white text-2xl font-black text-stone-700 shadow-lg">{brand.logo_url ? <img src={brand.logo_url} alt="" className="h-full w-full object-cover"/> : brand.name.slice(0, 1)}</div></div><div className="p-6"><p className="text-[11px] font-bold tracking-widest text-amber-700">{brand.industry || 'BRAND'}</p><h3 className="mt-2 text-xl font-black">{brand.name}</h3><p className="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-stone-500">{brand.description || 'اكتشف خدمات ومنتجات هذا البراند.'}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#6b273b]">زيارة البراند <ArrowLeft size={16} className="transition group-hover:-translate-x-1"/></span></div></a>)}</div>}
      </main>

      <footer className="bg-[#21151c] px-4 py-8 text-center text-xs text-stone-400"><div className="flex items-center justify-center gap-2 text-amber-200"><ShieldCheck size={15}/> ONE STOP SHOP</div><p className="mt-2">منصة واحدة، براندات متعددة، وهويات مستقلة.</p></footer>
    </div>
  );
}
