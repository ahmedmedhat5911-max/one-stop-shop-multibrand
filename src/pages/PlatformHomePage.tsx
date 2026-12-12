import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowUpLeft, Building2, CheckCircle2, ChevronDown,
  Compass, Layers3, Menu, Search, ShieldCheck, Sparkles, X, Zap, MessageCircle, Phone, HelpCircle, Building2
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Brand } from '@/lib/types';

export default function PlatformHomePage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [activeIndustry, setActiveIndustry] = useState('الكل');
  const [sortOrder, setSortOrder] = useState<'newest' | 'name'>('newest');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const contactPhone = '+201155227719';
  const whatsappUrl = 'https://wa.me/201155227719?text=' + encodeURIComponent('مرحباً، أريد الاستفسار عن منصة ONE STOP SHOP وإضافة براندي.');

  useEffect(() => {
    try {
      if (sessionStorage.getItem('oss-intro-seen') === '1' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setShowIntro(false);
        return;
      }
      sessionStorage.setItem('oss-intro-seen', '1');
    } catch {
      // Continue without session persistence if storage is blocked.
    }
    const introTimer = window.setTimeout(() => setShowIntro(false), 2800);
    return () => window.clearTimeout(introTimer);
  }, []);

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

  const industries = useMemo(() => ['الكل', ...Array.from(new Set(brands.map((brand) => brand.industry?.trim()).filter((value): value is string => Boolean(value))))], [brands]);

  const filteredBrands = useMemo(() => {
    const value = query.trim().toLocaleLowerCase('ar');
    return brands.filter((brand) => {
      const matchesIndustry = activeIndustry === 'الكل' || brand.industry === activeIndustry;
      const matchesQuery = !value || [brand.name, brand.industry ?? '', brand.description ?? '']
        .some((field) => field.toLocaleLowerCase('ar').includes(value));
      return matchesIndustry && matchesQuery;
    });
  }, [brands, query, activeIndustry]);

  const sortedBrands = useMemo(() => [...filteredBrands].sort((a, b) => {
    if (sortOrder === 'name') return a.name.localeCompare(b.name, 'ar');
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  }), [filteredBrands, sortOrder]);

  const scrollToBrands = () => {
    setMobileMenuOpen(false);
    document.getElementById('brands')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div dir="rtl" className="min-h-screen overflow-x-hidden bg-[#f7f2eb] font-body text-[#26171d] selection:bg-[#d6b66b]/40">
      <style>{`
        @keyframes oss-intro-reveal { 0% { opacity: 0; transform: translateY(22px) scale(.82); filter: blur(14px); } 55% { opacity: 1; transform: translateY(-3px) scale(1.035); filter: blur(0); } 100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); } }
        @keyframes oss-intro-ring { 0% { opacity: 0; transform: scale(.55) rotate(-35deg); } 65% { opacity: .8; } 100% { opacity: .35; transform: scale(1.18) rotate(18deg); } }
        @keyframes oss-intro-glow { 0%,100% { opacity: .35; transform: scale(.92); } 50% { opacity: .85; transform: scale(1.08); } }
        @keyframes oss-intro-word { from { opacity: 0; letter-spacing: .65em; transform: translateY(12px); } to { opacity: 1; letter-spacing: .24em; transform: translateY(0); } }
        @media (prefers-reduced-motion: reduce) { .oss-intro-logo, .oss-intro-ring, .oss-intro-glow, .oss-intro-word { animation: none !important; } }
      `}</style>
      {showIntro && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#100b0f] text-center text-white" role="status" aria-label="ONE STOP SHOP">
          <div className="pointer-events-none absolute inset-0" style={{backgroundImage:'radial-gradient(ellipse at 50% 48%, rgba(130,48,72,.42), transparent 34%), radial-gradient(ellipse at 50% 100%, rgba(194,153,83,.13), transparent 48%), linear-gradient(145deg,#100b0f,#24131d 55%,#100b0f)'}}/>
          <div className="pointer-events-none absolute h-[min(78vw,560px)] w-[min(78vw,560px)] rounded-full border border-[#d9bb79]/15 oss-intro-ring"/>
          <div className="pointer-events-none absolute h-[min(58vw,410px)] w-[min(58vw,410px)] rounded-full border border-[#d9bb79]/20 oss-intro-ring" style={{animationDelay:'.18s'}}/>
          <div className="relative flex flex-col items-center px-6">
            <div className="oss-intro-glow absolute top-2 h-40 w-40 rounded-full bg-[#b34e68]/20 blur-[65px]"/>
            <div className="oss-intro-logo relative flex h-36 w-36 items-center justify-center rounded-[38px] border border-[#e4ca8b]/70 bg-gradient-to-br from-[#6d3448] via-[#3c202d] to-[#1c1118] shadow-[0_0_0_8px_rgba(216,188,123,.045),0_24px_90px_rgba(0,0,0,.55),0_0_55px_rgba(199,155,83,.18)] sm:h-44 sm:w-44 sm:rounded-[46px]">
              <span className="absolute inset-2 rounded-[30px] border border-[#e4ca8b]/25 sm:rounded-[38px]"/>
              <span className="relative text-[49px] font-black tracking-[-.12em] text-[#f3dfad] drop-shadow-[0_3px_18px_rgba(228,202,139,.28)] sm:text-[62px]">SOS</span>
              <Sparkles size={19} className="absolute -right-2 -top-2 text-[#f0d99f]"/>
              <span className="absolute -bottom-3 h-1 w-16 rounded-full bg-gradient-to-r from-transparent via-[#e2c27d] to-transparent shadow-[0_0_18px_#d8bc7b]"/>
            </div>
            <div className="oss-intro-word mt-9 text-[15px] font-black text-[#f2dfb4] sm:text-xl">ONE STOP SHOP</div>
            <div className="mt-3 text-[10px] tracking-[.32em] text-[#c7a96f] sm:text-xs">كل اختياراتك في مكان واحد</div>
            <div className="mt-8 h-px w-28 bg-gradient-to-l from-transparent via-[#e2c27d] to-transparent"/>
          </div>
          <button type="button" onClick={() => setShowIntro(false)} className="absolute bottom-8 rounded-full border border-white/15 bg-white/[.05] px-5 py-2 text-[11px] text-white/65 transition hover:border-[#e2c27d]/60 hover:text-[#f2dfb4]">تخطي المقدمة</button>
        </div>
      )}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#21151c]/95 text-white shadow-[0_8px_30px_rgba(25,10,16,.12)] backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-4 sm:h-20 sm:px-7 lg:px-12">
          <a href="#" className="group flex min-w-0 items-center gap-3" aria-label="ONE STOP SHOP الرئيسية">
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#d8bc7b]/50 bg-gradient-to-br from-[#4d2935] to-[#2b1720] text-[#e7cb8d] shadow-lg shadow-black/20 sm:h-11 sm:w-11">
              <Sparkles size={20} strokeWidth={1.7}/>
              <span className="absolute -inset-1 rounded-[19px] border border-[#d8bc7b]/10"/>
            </span>
            <span className="min-w-0">
              <b className="block truncate text-[13px] font-black tracking-[.12em] sm:text-[15px]">ONE STOP SHOP</b>
              <small className="mt-0.5 block text-[10px] text-[#cbbba9] sm:text-[11px]">وجهتك لكل البراندات</small>
            </span>
          </a>

          <nav className="hidden items-center gap-8 text-[13px] font-semibold text-[#e7ddd4] md:flex">
            <a href="#home" className="transition hover:text-[#e8cb8a]">الرئيسية</a>
            <a href="#brands" className="transition hover:text-[#e8cb8a]">اكتشف البراندات</a>
            <a href="#about" className="transition hover:text-[#e8cb8a]">عن المنصة</a>
          </nav>

          <div className="hidden md:block">
            <a href="#/admin" className="inline-flex items-center gap-2 rounded-full border border-[#d8bc7b]/45 bg-[#d8bc7b]/10 px-5 py-2.5 text-xs font-bold text-[#f0dba9] transition hover:border-[#e8cb8a] hover:bg-[#d8bc7b]/20">
              <ShieldCheck size={15}/> بوابة الشركاء والإدارة
            </a>
          </div>
          <button type="button" onClick={() => setMobileMenuOpen((v) => !v)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-white md:hidden" aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}>
            {mobileMenuOpen ? <X size={20}/> : <Menu size={20}/>}
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#21151c] px-4 pb-5 pt-3 md:hidden">
            <nav className="flex flex-col gap-1 text-sm font-semibold">
              <a onClick={() => setMobileMenuOpen(false)} href="#home" className="rounded-xl px-3 py-3 hover:bg-white/5">الرئيسية</a>
              <button onClick={scrollToBrands} className="rounded-xl px-3 py-3 text-right hover:bg-white/5">اكتشف البراندات</button>
              <a onClick={() => setMobileMenuOpen(false)} href="#about" className="rounded-xl px-3 py-3 hover:bg-white/5">عن المنصة</a>
              <a onClick={() => setMobileMenuOpen(false)} href="#/admin" className="mt-2 rounded-xl border border-[#d8bc7b]/40 bg-[#d8bc7b]/10 px-3 py-3 text-center text-[#f0dba9]">بوابة الشركاء والإدارة</a>
            </nav>
          </div>
        )}
      </header>

      <main>
        <section id="home" className="relative isolate overflow-hidden bg-[#21151c] text-white">
          <div className="pointer-events-none absolute inset-0 -z-10" style={{backgroundImage:'radial-gradient(ellipse at 14% 18%, rgba(132,52,74,.36), transparent 34%), radial-gradient(ellipse at 88% 78%, rgba(190,150,75,.17), transparent 35%), linear-gradient(115deg, #21151c 0%, #2b1821 52%, #24151d 100%)'}}/>
          <div className="pointer-events-none absolute -left-32 top-12 -z-10 h-80 w-80 rounded-full border border-[#d8bc7b]/10"/>
          <div className="pointer-events-none absolute -left-20 top-24 -z-10 h-56 w-56 rounded-full border border-[#d8bc7b]/10"/>
          <div className="mx-auto grid min-h-[610px] max-w-[1440px] items-center gap-10 px-4 pb-16 pt-12 sm:px-7 sm:pb-20 sm:pt-16 lg:min-h-[690px] lg:grid-cols-[1.02fr_.98fr] lg:gap-16 lg:px-12 lg:py-20">
            <div className="relative z-10 mx-auto w-full max-w-2xl text-center lg:mx-0 lg:text-right">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#d8bc7b]/30 bg-white/[.045] px-4 py-2 text-[10px] font-bold tracking-wide text-[#e8d5a8] sm:text-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d8bc7b] shadow-[0_0_12px_#d8bc7b]"/>
                عالم متكامل من الاختيارات في مكان واحد
              </div>
              <h1 className="text-[clamp(2.25rem,8vw,5.2rem)] font-black leading-[1.22] tracking-tight">
                كل اللي بتدور عليه،
                <span className="mt-1 block bg-gradient-to-l from-[#f4e5bd] via-[#d9bb76] to-[#b78d4c] bg-clip-text text-transparent">في مكان واحد.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-[14px] leading-8 text-[#d5c8c1] sm:mt-7 sm:text-[17px] sm:leading-9 lg:mx-0">
                اكتشف براندات وخدمات متنوعة، قارن اختياراتك، ووصل للبراند المناسب بسهولة. تجربة منظمة تجمع لك عوالم مختلفة تحت منصة واحدة.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <button onClick={scrollToBrands} className="group inline-flex min-h-[54px] items-center justify-center gap-3 rounded-2xl bg-gradient-to-l from-[#f0d99f] via-[#dfc17e] to-[#c49a55] px-7 text-sm font-black text-[#281820] shadow-[0_12px_35px_rgba(196,154,85,.2)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_42px_rgba(196,154,85,.3)] active:translate-y-0 sm:min-w-[205px]">
                  ابدأ الاستكشاف <ArrowLeft size={18} className="transition group-hover:-translate-x-1"/>
                </button>
                <a href="#about" className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/[.04] px-7 text-sm font-bold text-white transition hover:bg-white/[.09]">
                  اكتشف تجربة المنصة <ArrowUpLeft size={17}/>
                </a>
              </div>
              <div className="mt-10 grid grid-cols-3 divide-x divide-x-reverse divide-white/10 border-t border-white/10 pt-6 text-center lg:max-w-lg lg:text-right">
                <div className="px-2 first:pr-0"><b className="block text-xl font-black text-[#e7cc91] sm:text-2xl">{loading ? '—' : brands.length.toLocaleString('ar-EG')}</b><span className="mt-1 block text-[10px] text-[#bcaeaa] sm:text-xs">براند متاح</span></div>
                <div className="px-2"><b className="block text-xl font-black text-[#e7cc91] sm:text-2xl">01</b><span className="mt-1 block text-[10px] text-[#bcaeaa] sm:text-xs">منصة واحدة</span></div>
                <div className="px-2 last:pl-0"><b className="block text-xl font-black text-[#e7cc91] sm:text-2xl">∞</b><span className="mt-1 block text-[10px] text-[#bcaeaa] sm:text-xs">اختيارات متنوعة</span></div>
              </div>
            </div>

            <div className="relative mx-auto hidden h-[450px] w-full max-w-[590px] lg:block">
              <div className="absolute inset-8 rounded-[42px] border border-[#d8bc7b]/20 bg-white/[.025]"/>
              <div className="absolute inset-16 rounded-[34px] border border-white/10"/>
              <div className="absolute right-1/2 top-1/2 flex h-48 w-48 -translate-y-1/2 translate-x-1/2 flex-col items-center justify-center rounded-[42px] border border-[#e5cd93]/40 bg-gradient-to-br from-[#573142] via-[#39212d] to-[#24151d] text-center shadow-[0_25px_80px_rgba(0,0,0,.45)]">
                <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#e5cd93]/40 bg-[#d8bc7b]/10 text-[#e8d29c]"><Sparkles size={28}/></span>
                <b className="text-lg tracking-widest">ONE STOP</b><span className="mt-1 text-[10px] tracking-[.28em] text-[#ddc795]">SHOP</span>
              </div>
              <div className="absolute right-2 top-12 w-52 rotate-[5deg] overflow-hidden rounded-3xl border border-white/15 bg-[#fffaf2] p-2.5 text-[#2a1b20] shadow-2xl transition duration-500 hover:rotate-0">
                <div className="h-28 overflow-hidden rounded-2xl bg-[#e9dfd1]">{brands[0]?.cover_url ? <img src={brands[0].cover_url} alt="" className="h-full w-full object-cover"/> : <div className="h-full w-full bg-gradient-to-br from-[#78384b] to-[#2a1720]"/>}</div>
                <div className="px-2 pb-2 pt-3"><span className="text-[9px] font-bold tracking-widest text-[#9a7540]">DISCOVER</span><b className="mt-1 block truncate text-sm">{brands[0]?.name ?? 'براندات مميزة'}</b></div>
              </div>
              <div className="absolute bottom-10 left-0 w-56 -rotate-[5deg] overflow-hidden rounded-3xl border border-white/15 bg-[#fffaf2] p-2.5 text-[#2a1b20] shadow-2xl transition duration-500 hover:rotate-0">
                <div className="h-32 overflow-hidden rounded-2xl bg-[#e9dfd1]">{brands[1]?.cover_url ? <img src={brands[1].cover_url} alt="" className="h-full w-full object-cover"/> : <div className="h-full w-full bg-gradient-to-br from-[#c7a76c] to-[#68404b]"/>}</div>
                <div className="px-2 pb-2 pt-3"><span className="text-[9px] font-bold tracking-widest text-[#9a7540]">YOUR NEXT CHOICE</span><b className="mt-1 block truncate text-sm">{brands[1]?.name ?? 'اختيارات تناسبك'}</b></div>
              </div>
              <div className="absolute bottom-4 right-8 flex items-center gap-2 rounded-2xl border border-white/15 bg-[#33212a]/90 px-4 py-3 text-xs text-[#e8d9ce] shadow-xl backdrop-blur"><CheckCircle2 size={16} className="text-[#d8bc7b]"/> كل اختياراتك في تجربة واحدة</div>
              <div className="absolute left-8 top-5 text-[#d8bc7b]/60"><Sparkles size={24}/></div>
            </div>
            <div className="relative mx-auto grid w-full max-w-xl grid-cols-[1.1fr_.9fr] gap-3 lg:hidden">
              <div className="relative mt-5 h-40 overflow-hidden rounded-[26px] border border-white/15 bg-[#3a202c] shadow-2xl sm:h-52">
                {brands[0]?.cover_url ? <img src={brands[0].cover_url} alt={brands[0].name} className="h-full w-full object-cover"/> : <div className="h-full w-full bg-gradient-to-br from-[#9a5b62] via-[#56303d] to-[#25151d]"/>}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1c1017]/90 via-black/5 to-transparent"/>
                <div className="absolute bottom-3 right-3 left-3"><span className="text-[9px] font-bold tracking-[.18em] text-[#e7cc91]">FEATURED BRAND</span><b className="mt-1 block truncate text-sm text-white">{brands[0]?.name ?? 'اكتشف براندات مميزة'}</b></div>
              </div>
              <div className="flex flex-col gap-3">
                <div className="relative h-[104px] overflow-hidden rounded-[24px] border border-white/15 bg-[#49313a] shadow-xl sm:h-[118px]">
                  {brands[1]?.cover_url ? <img src={brands[1].cover_url} alt={brands[1].name} className="h-full w-full object-cover"/> : <div className="h-full w-full bg-gradient-to-br from-[#c6a46b] to-[#57313e]"/>}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1c1017]/85 to-transparent"/>
                  <b className="absolute bottom-3 right-3 left-3 truncate text-xs text-white">{brands[1]?.name ?? 'اختيارات تستحق الاكتشاف'}</b>
                </div>
                <div className="flex flex-1 flex-col justify-center rounded-[24px] border border-[#d8bc7b]/25 bg-[#d8bc7b]/[.08] p-3">
                  <Sparkles size={19} className="text-[#e7cc91]"/>
                  <b className="mt-2 text-xs text-white">عالم من البراندات</b>
                  <span className="mt-1 text-[10px] leading-5 text-[#cbbdb8]">كل اختيار له تجربة مختلفة</span>
                </div>
              </div>
            </div>
          </div>
          <button onClick={scrollToBrands} className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[10px] text-white/50 transition hover:text-white lg:flex">اكتشف المزيد <ChevronDown size={14}/></button>
        </section>

        <section id="brands" className="scroll-mt-24 bg-[#f7f2eb] px-4 py-14 sm:px-7 sm:py-20 lg:px-12">
          <div className="mx-auto max-w-[1320px]">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="mb-3 flex items-center gap-2 text-[10px] font-black tracking-[.28em] text-[#9b7440]"><span className="h-px w-7 bg-[#b9975b]"/> OUR BRANDS</div>
                <h2 className="text-3xl font-black leading-tight sm:text-4xl">اكتشف البراند المناسب ليك</h2>
                <p className="mt-3 max-w-xl text-sm leading-7 text-[#786a67] sm:text-base">تصفح البراندات المتاحة، واختار وجهتك التالية بخطوات بسيطة.</p>
              </div>
              <div className="flex w-full items-center gap-2 rounded-2xl border border-[#e6ddd2] bg-white px-4 py-3.5 shadow-[0_8px_25px_rgba(54,31,37,.04)] transition focus-within:border-[#b9975b] focus-within:ring-4 focus-within:ring-[#b9975b]/10 md:max-w-[360px]">
                <Search size={18} className="shrink-0 text-[#9a7c55]"/>
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث عن براند أو مجال..." className="w-full min-w-0 bg-transparent text-sm text-[#2b1a20] outline-none placeholder:text-[#a99d95]" aria-label="ابحث عن براند أو مجال"/>
                {query && <button onClick={() => { setQuery(''); setActiveIndustry('الكل'); }} className="shrink-0 text-xs font-bold text-[#8b6c4a]">مسح</button>}
              </div>
            </div>

            <div className="no-scrollbar mt-7 flex gap-2 overflow-x-auto pb-2" aria-label="تصفية حسب المجال">
              {industries.map((industry) => <button key={industry} onClick={() => setActiveIndustry(industry)} className={`shrink-0 rounded-full border px-4 py-2.5 text-xs font-bold transition ${activeIndustry === industry ? 'border-[#39212b] bg-[#39212b] text-[#f1dfb6] shadow-lg shadow-[#39212b]/10' : 'border-[#e2d7ca] bg-white/80 text-[#756761] hover:border-[#c5a46c] hover:text-[#6f3a4b]'}`}>{industry}</button>)}
            </div>

            <div className="mt-8 flex items-center justify-between border-b border-[#e5dbcf] pb-4 text-xs">
              <span className="font-bold text-[#6e5d5c]">{loading ? 'جارٍ تجهيز البراندات...' : `${filteredBrands.length.toLocaleString('ar-EG')} نتيجة`}</span>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-[11px] font-semibold text-[#88766d]">ترتيب حسب
                  <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as 'newest' | 'name')} className="rounded-xl border border-[#e5dbcf] bg-white px-3 py-2 text-xs font-bold text-[#39212b] outline-none focus:border-[#b9975b]">
                    <option value="newest">الأحدث</option><option value="name">الاسم</option>
                  </select>
                </label>
                <span className="hidden items-center gap-1.5 text-[#9b7440] sm:inline-flex"><Compass size={14}/> اختيارات متنوعة</span>
              </div>
            </div>

            <div className="mt-6">
              {loading ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[1,2,3].map((item) => <div key={item} className="overflow-hidden rounded-[26px] border border-[#e9dfd4] bg-white"><div className="h-48 animate-pulse bg-[#e9e0d6]"/><div className="space-y-3 p-5"><div className="h-3 w-1/4 animate-pulse rounded bg-[#eee7df]"/><div className="h-5 w-2/3 animate-pulse rounded bg-[#eee7df]"/><div className="h-3 w-full animate-pulse rounded bg-[#eee7df]"/></div></div>)}</div>
              ) : error ? (
                <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>
              ) : filteredBrands.length === 0 ? (
                <div className="rounded-[28px] border border-dashed border-[#d9cbbb] bg-white/70 px-5 py-14 text-center sm:py-20">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f2e9dc] text-[#a17b47]"><Layers3 size={26}/></span>
                  <h3 className="mt-4 text-lg font-black">{query ? 'مفيش نتائج مطابقة للبحث' : 'قريباً… اختيارات جديدة'}</h3>
                  <p className="mt-2 text-sm text-[#887a72]">{query ? 'جرّب تكتب اسم أو مجال مختلف.' : 'نعمل على إضافة براندات جديدة لتجربتك.'}</p>
                  {query && <button onClick={() => setQuery('')} className="mt-5 rounded-full border border-[#c5a46c] px-5 py-2 text-xs font-bold text-[#76572f]">عرض كل البراندات</button>}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
                  {sortedBrands.map((brand, index) => (
                    <a key={brand.id} href={`#/brand/${brand.slug}`} className="group relative isolate min-h-[330px] overflow-hidden rounded-[28px] border border-[#e8ded3] bg-[#2b1821] shadow-[0_12px_35px_rgba(48,29,35,.08)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_25px_60px_rgba(48,29,35,.18)] sm:min-h-[390px]">
                      {brand.cover_url ? <img src={brand.cover_url} alt={brand.name} loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-105"/> : <div className="absolute inset-0 -z-20" style={{background:`radial-gradient(circle at 80% 20%, ${brand.theme?.primary ?? '#9a5b62'} 0%, transparent 48%), linear-gradient(145deg, #57313e, #21151c)`}}/>}
                      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#1b1016] via-[#21151c]/25 to-black/5"/>
                      <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3 py-2 text-[9px] font-bold tracking-[.14em] text-white backdrop-blur-md"><span className="h-1.5 w-1.5 rounded-full bg-[#e4c782]"/> {brand.industry || 'BRAND'}</div>
                      <div className="absolute bottom-0 right-0 left-0 p-5 sm:p-6">
                        <div className="mb-4 flex items-end justify-between gap-3">
                          <div className="flex h-[58px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-[18px] border border-white/70 bg-[#fffaf2] text-2xl font-black text-[#593344] shadow-xl">
                            {brand.logo_url ? <img src={brand.logo_url} alt={brand.name} loading="lazy" className="h-full w-full object-cover"/> : brand.name.slice(0,1)}
                          </div>
                          <span className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/35 bg-white/10 text-white backdrop-blur transition group-hover:-translate-x-1 group-hover:bg-[#e2c37f] group-hover:text-[#281820]"><ArrowLeft size={18}/></span>
                        </div>
                        <h3 className="text-2xl font-black text-white drop-shadow sm:text-[27px]">{brand.name}</h3>
                        <p className="mt-2 line-clamp-2 max-w-md text-[12px] leading-6 text-white/80 sm:text-[13px]">{brand.description || 'اكتشف الخدمات والتجارب المميزة لهذا البراند.'}</p>
                        <div className="mt-4 flex items-center justify-between border-t border-white/20 pt-3">
                          <span className="text-xs font-extrabold text-[#f0d99f]">اكتشف البراند</span>
                          <span className="text-[10px] text-white/60">0{index + 1}</span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <section id="about" className="relative overflow-hidden bg-[#eee5d9] px-4 py-16 sm:px-7 sm:py-24 lg:px-12">
          <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full border border-[#b99a68]/20"/>
          <div className="mx-auto max-w-[1320px]">
            <div className="grid gap-10 md:grid-cols-[1.1fr_.9fr] md:items-center">
              <div>
                <div className="mb-3 flex items-center gap-2 text-[10px] font-black tracking-[.25em] text-[#9b7440]"><Zap size={14}/> ABOUT ONE STOP SHOP</div>
                <h2 className="max-w-2xl text-3xl font-black leading-relaxed sm:text-4xl">من نحن؟</h2>
                <p className="mt-5 max-w-2xl text-sm leading-8 text-[#655653] sm:text-base">ONE STOP SHOP منصة بتجمع براندات وأنشطة مختلفة في مكان واحد، وبتسهّل على العملاء اكتشاف الخدمات والتعرّف على تفاصيل كل براند والتواصل معاه. وفي نفس الوقت بتوفر لأصحاب البراندات مساحة رقمية منظمة لعرض هويتهم وخدماتهم والوصول لعملاء جدد.</p>
                <p className="mt-3 max-w-2xl text-sm leading-8 text-[#786a67]">كل براند بيحتفظ باسمه وشكله وطريقته الخاصة، علشان العميل يقدر يتعرف عليه بشكل واضح ومستقل.</p>
                <button onClick={scrollToBrands} className="mt-6 inline-flex min-h-[50px] items-center justify-center gap-3 rounded-2xl bg-[#2a1921] px-6 text-sm font-bold text-[#f0dba9] shadow-lg transition hover:bg-[#462735]">اكتشف البراندات <ArrowLeft size={17}/></button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl border border-[#dfd2c2] bg-white/75 p-6"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f1e7d8] text-[#9b7440]"><Compass size={21}/></span><h3 className="mt-4 font-black">اكتشف بسهولة</h3><p className="mt-2 text-xs leading-6 text-[#786a67]">ابحث عن البراندات حسب الاسم أو المجال واستعرض الخيارات المتاحة.</p></div>
                <div className="rounded-3xl border border-[#dfd2c2] bg-white/75 p-6"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f1e7d8] text-[#9b7440]"><Layers3 size={21}/></span><h3 className="mt-4 font-black">هوية مستقلة</h3><p className="mt-2 text-xs leading-6 text-[#786a67]">صفحة خاصة لكل براند لعرض نبذته وأقسامه وخدماته.</p></div>
                <div className="rounded-3xl border border-[#dfd2c2] bg-white/75 p-6"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f1e7d8] text-[#9b7440]"><ShieldCheck size={21}/></span><h3 className="mt-4 font-black">إدارة منظمة</h3><p className="mt-2 text-xs leading-6 text-[#786a67]">أدوات لإدارة بيانات البراند والكتالوج وفق صلاحيات الحساب.</p></div>
                <div className="rounded-3xl border border-[#dfd2c2] bg-white/75 p-6"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f1e7d8] text-[#9b7440]"><MessageCircle size={21}/></span><h3 className="mt-4 font-black">تواصل مباشر</h3><p className="mt-2 text-xs leading-6 text-[#786a67]">الوصول لوسائل التواصل المتاحة لكل براند بسهولة.</p></div>
              </div>
            </div>
          </div>
        </section>

        <section id="join" className="relative overflow-hidden bg-[#21151c] px-4 py-16 text-white sm:px-7 sm:py-20 lg:px-12">
          <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full border border-[#d8bc7b]/15"/>
          <div className="pointer-events-none absolute -right-20 -bottom-28 h-96 w-96 rounded-full bg-[#8b4055]/15 blur-3xl"/>
          <div className="relative mx-auto max-w-[1320px]">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-[10px] font-black tracking-[.3em] text-[#d8bc7b]">GROW WITH US</span>
              <h2 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">خلّي براندك جزء من عالم أكبر</h2>
              <p className="mt-4 text-sm leading-8 text-[#d5c8c1] sm:text-base">لو عندك نشاط أو براند وعايز تعرض خدماتك بشكل احترافي، تواصل معانا وهنساعدك تبدأ خطوات الانضمام للمنصة.</p>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-white/[.045] p-6 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d8bc7b]/30 bg-[#d8bc7b]/10 text-[#e7cc91]"><Building2 size={22}/></span><h3 className="mt-4 font-black">اعرض براندك</h3><p className="mt-2 text-xs leading-6 text-[#c5b8b4]">عرّف الناس بنشاطك وهويتك وخدماتك في صفحة مستقلة.</p></div>
              <div className="rounded-3xl border border-white/10 bg-white/[.045] p-6 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d8bc7b]/30 bg-[#d8bc7b]/10 text-[#e7cc91]"><Compass size={22}/></span><h3 className="mt-4 font-black">وسّع الوصول</h3><p className="mt-2 text-xs leading-6 text-[#c5b8b4]">خلّي العملاء يكتشفوا نشاطك من خلال منصة واحدة.</p></div>
              <div className="rounded-3xl border border-white/10 bg-white/[.045] p-6 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d8bc7b]/30 bg-[#d8bc7b]/10 text-[#e7cc91]"><ShieldCheck size={22}/></span><h3 className="mt-4 font-black">نظّم خدماتك</h3><p className="mt-2 text-xs leading-6 text-[#c5b8b4]">اعرض الأقسام والخدمات وحدث بياناتك من مساحة الإدارة.</p></div>
            </div>
            <div className="mt-10 flex flex-col items-center justify-between gap-5 rounded-[28px] border border-[#d8bc7b]/25 bg-gradient-to-l from-[#51303d]/80 to-[#2d1b25]/80 p-6 text-center sm:flex-row sm:p-8 sm:text-right">
              <div><h3 className="text-xl font-black text-[#f0dba9]">أضف البراند الخاص بك</h3><p className="mt-2 text-sm leading-7 text-[#d5c8c1]">اضغط للتواصل مع فريق ONE STOP SHOP على واتساب، وابدأ طلب الانضمام.</p></div>
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-[#f0d99f] to-[#c49a55] px-6 text-sm font-black text-[#281820] transition hover:-translate-y-0.5"><MessageCircle size={18}/> أضف البراند الخاص بك</a>
            </div>
          </div>
        </section>

        <section id="faq" className="bg-[#f7f2eb] px-4 py-14 sm:px-7 sm:py-20 lg:px-12">
          <div className="mx-auto max-w-[900px]">
            <div className="mb-8 text-center"><span className="text-[10px] font-black tracking-[.25em] text-[#9b7440]">HELP CENTER</span><h2 className="mt-3 text-3xl font-black">أسئلة بتهمك</h2></div>
            <div className="space-y-3">
              <details className="group rounded-2xl border border-[#e6ddd2] bg-white p-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-black"><span>إزاي أضيف البراند الخاص بيا؟</span><HelpCircle size={18} className="shrink-0 text-[#a17b47]"/></summary><p className="mt-3 text-sm leading-7 text-[#786a67]">تواصل معانا من زر «أضف البراند الخاص بك» على واتساب، وهنوضح لك البيانات والخطوات المطلوبة للانضمام.</p></details>
              <details className="group rounded-2xl border border-[#e6ddd2] bg-white p-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-black"><span>هل لكل براند صفحة مستقلة؟</span><HelpCircle size={18} className="shrink-0 text-[#a17b47]"/></summary><p className="mt-3 text-sm leading-7 text-[#786a67]">نعم، كل براند له صفحة تعرض هويته وتعريفه والأقسام والخدمات المتاحة ووسائل التواصل المسجلة.</p></details>
              <details className="group rounded-2xl border border-[#e6ddd2] bg-white p-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-black"><span>إزاي أتواصل مع براند معين؟</span><HelpCircle size={18} className="shrink-0 text-[#a17b47]"/></summary><p className="mt-3 text-sm leading-7 text-[#786a67]">افتح صفحة البراند واستخدم وسائل الاتصال أو الواتساب المتاحة فيها.</p></details>
            </div>
          </div>
        </section>
      </main>

      <nav className="fixed bottom-3 left-3 right-3 z-50 grid grid-cols-3 gap-1 rounded-2xl border border-white/15 bg-[#241720]/95 p-1.5 text-white shadow-[0_12px_40px_rgba(20,8,14,.35)] backdrop-blur-xl md:hidden" aria-label="التنقل السريع">
        <a href="#home" className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-bold text-[#e8d5a8]"><Sparkles size={15}/> الرئيسية</a>
        <button onClick={scrollToBrands} className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl bg-white/[.07] text-[10px] font-bold text-white"><Compass size={15}/> البراندات</button>
        <a href="#/admin" className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-bold text-[#e8d5a8]"><ShieldCheck size={15}/> الشركاء</a>
      </nav>

      <footer id="contact" className="bg-[#21151c] px-4 pb-24 pt-12 text-white sm:px-7 sm:pb-24 sm:pt-14 md:pb-12 lg:px-12">
        <div className="mx-auto grid max-w-[1320px] gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_.8fr_.8fr_1fr]">
          <div>
            <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#d8bc7b]/40 bg-[#d8bc7b]/10 text-[#e7cc91]"><Sparkles size={21}/></span><div><b className="block text-sm tracking-[.16em]">ONE STOP SHOP</b><span className="mt-1 block text-[10px] text-[#bcaeaa]">كل اختياراتك في مكان واحد</span></div></div>
            <p className="mt-5 max-w-sm text-xs leading-7 text-[#bcaeaa]">منصة تجمع براندات متنوعة، وتسهّل على العملاء اكتشافها، وتمنح أصحاب الأنشطة مساحة لعرض هويتهم وخدماتهم.</p>
          </div>
          <div><h3 className="text-sm font-black text-[#f0dba9]">استكشف المنصة</h3><div className="mt-4 flex flex-col gap-3 text-xs text-[#c8bbb5]"><a className="transition hover:text-[#f0dba9]" href="#home">الرئيسية</a><a className="transition hover:text-[#f0dba9]" href="#brands">اكتشف البراندات</a><a className="transition hover:text-[#f0dba9]" href="#about">من نحن</a><a className="transition hover:text-[#f0dba9]" href="#faq">الأسئلة الشائعة</a></div></div>
          <div><h3 className="text-sm font-black text-[#f0dba9]">للشركاء</h3><div className="mt-4 flex flex-col gap-3 text-xs text-[#c8bbb5]"><a className="transition hover:text-[#f0dba9]" href="#join">أضف البراند الخاص بك</a><a className="transition hover:text-[#f0dba9]" href="#/admin">بوابة الشركاء والإدارة</a><a className="transition hover:text-[#f0dba9]" href={whatsappUrl} target="_blank" rel="noreferrer">استفسر عن الانضمام</a></div></div>
          <div><h3 className="text-sm font-black text-[#f0dba9]">تواصل معنا</h3><p className="mt-4 text-xs leading-6 text-[#bcaeaa]">يسعدنا استقبال استفساراتك وطلبات انضمام البراندات.</p><a href={`tel:${contactPhone}`} className="mt-4 flex items-center gap-2 text-sm font-bold text-white transition hover:text-[#f0dba9]" dir="ltr"><Phone size={16} className="text-[#d8bc7b]"/> 01155227719</a><a href={whatsappUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#d8bc7b] px-4 text-xs font-black text-[#281820] transition hover:bg-[#f0d99f]"><MessageCircle size={16}/> تواصل عبر واتساب</a></div>
        </div>
        <div className="mx-auto mt-10 flex max-w-[1320px] flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center sm:flex-row"><p className="text-[10px] text-[#8f8181]">© {new Date().getFullYear()} ONE STOP SHOP. جميع الحقوق محفوظة.</p><p className="text-[10px] text-[#8f8181]">منصة واحدة، براندات متعددة، وتجربة أسهل.</p></div>
      </footer>
    </div>
  );
}
