import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { CategoryWithServices } from '@/lib/types';

interface CatalogState {
  categories: CategoryWithServices[];
  loading: boolean;
  error: boolean;
}

export function useCatalog(): CatalogState {
  const [state, setState] = useState<CatalogState>({ categories: [], loading: true, error: false });

  useEffect(() => {
    let active = true;
    (async () => {
      const { data: brand, error: brandError } = await supabase
        .from('brands').select('id').eq('slug', 'one-stop-shop').maybeSingle();
      if (brandError || !brand) {
        if (active) setState({ categories: [], loading: false, error: true });
        return;
      }
      const [catsRes, servicesRes] = await Promise.all([
        supabase.from('categories').select('*').eq('brand_id', brand.id).order('sort_order'),
        supabase.from('services').select('*').eq('brand_id', brand.id).order('sort_order'),
      ]);
      if (!active) return;
      if (catsRes.error || servicesRes.error || !catsRes.data || !servicesRes.data) {
        setState({ categories: [], loading: false, error: true });
        return;
      }
      const services = servicesRes.data;
      setState({
        categories: catsRes.data.map((c) => ({
          ...c,
          services: services.filter((s) => s.category_id === c.id),
        })),
        loading: false,
        error: false,
      });
    })();
    return () => {
      active = false;
    };
  }, []);

  return state;
}

export function openCategoryPage(slug: string) {
  window.location.hash = `#/legacy/category/${slug}`;
}
