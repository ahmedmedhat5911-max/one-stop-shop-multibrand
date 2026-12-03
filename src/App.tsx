import { useEffect, useState } from 'react';
import HomePage from '@/pages/HomePage';
import AdminPage from '@/pages/AdminPage';
import PlatformHomePage from '@/pages/PlatformHomePage';
import BrandStorefrontPage from '@/pages/BrandStorefrontPage';
import AuthCallbackPage from '@/pages/AuthCallbackPage';
import { LanguageProvider } from '@/lib/language';

function getRoute(hash: string) {
  if (hash.startsWith('#/admin')) return { type: 'admin' as const };
  const brandMatch = hash.match(/^#\/brand\/([^/?#]+)/);
  if (brandMatch) return { type: 'brand' as const, slug: decodeURIComponent(brandMatch[1]) };
  if (hash.startsWith('#/legacy')) return { type: 'legacy' as const };
  return { type: 'directory' as const };
}

export default function App() {
  if (window.location.pathname.replace(/\\/$/, '') === '/auth/callback') return <AuthCallbackPage />;
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const route = getRoute(hash);
  if (route.type === 'admin') return <AdminPage />;
  if (route.type === 'brand') return <LanguageProvider><BrandStorefrontPage slug={route.slug} /></LanguageProvider>;
  if (route.type === 'legacy') return <HomePage />;
  return <PlatformHomePage />;
}
