import { useEffect, useMemo, useState } from 'react';
import { useCatalog } from '@/lib/useCatalog';
import { LanguageProvider } from '@/lib/language';
import type { CategoryWithServices } from '@/lib/types';
import Hero from '@/components/Hero';
import CategoryGrid from '@/components/CategoryGrid';
import FeaturedPackages from '@/components/FeaturedPackages';
import Features from '@/components/Features';
import BookingCTA from '@/components/BookingCTA';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import CategoryPage from '@/components/CategoryPage';

function getCategoryFromHash(hash: string): string | null {
  const match = hash.match(/^#\/legacy\/category\/(.+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function Shell() {
  const { categories, loading, error } = useCatalog();
  const [query, setQuery] = useState('');
  const [routeSlug, setRouteSlug] = useState<string | null>(() => getCategoryFromHash(window.location.hash));

  useEffect(() => {
    const onHashChange = () => setRouteSlug(getCategoryFromHash(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const routedCategory: CategoryWithServices | null =
    routeSlug ? categories.find((c) => c.slug === routeSlug) ?? null : null;

  const filteredForSearch = useMemo(() => {
    const q = query.trim();
    if (!q) return categories;
    const qLower = q.toLowerCase();
    return categories
      .map((c) => {
        const catMatch = c.name_ar.includes(q) || c.tagline_ar.includes(q) || c.description_ar.includes(q);
        const matchedServices = catMatch
          ? c.services
          : c.services.filter((s) => s.name_ar.includes(q) || s.name_ar.toLowerCase().includes(qLower));
        return matchedServices.length > 0 ? { ...c, services: matchedServices } : null;
      })
      .filter((c): c is CategoryWithServices => c !== null);
  }, [categories, query]);

  return (
    <div className="min-h-screen">
      <Header />
      {routedCategory ? (
        <CategoryPage
          category={routedCategory}
          onBack={() => {
            window.location.hash = '#/legacy';
            setRouteSlug(null);
          }}
        />
      ) : (
        <main>
          <Hero query={query} onQueryChange={setQuery} categories={categories} />
          <CategoryGrid categories={filteredForSearch} loading={loading} error={error} />
          <FeaturedPackages categories={categories} loading={loading} />
          <Features />
          <BookingCTA />
        </main>
      )}
      <Footer />
    </div>
  );
}

export default function HomePage() {
  return (
    <LanguageProvider>
      <Shell />
    </LanguageProvider>
  );
}
