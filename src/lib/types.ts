export interface Brand {
  id: string;
  name: string;
  slug: string;
  industry: string | null;
  description: string | null;
  logo_url: string | null;
  cover_url: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  social_links: Record<string, string>;
  theme: Record<string, string>;
  page_content?: Record<string, unknown>;
  status: 'draft' | 'active' | 'suspended';
  created_at: string;
}

export interface Category {
  id: string;
  brand_id: string;
  slug: string;
  name_ar: string;
  tagline_ar: string;
  description_ar: string;
  icon: string;
  gradient: string;
  image_url: string | null;
  sort_order: number;
}

export interface Service {
  id: string;
  brand_id: string;
  category_id: string;
  name_ar: string;
  description_ar: string;
  price_from: number;
  price_before?: number | null;
  sale_price?: number | null;
  duration_minutes: number | null;
  is_package: boolean;
  image_urls?: string[];
  availability_status?: 'available' | 'temporarily_unavailable' | 'reserved';
  sort_order: number;
}

export interface CategoryWithServices extends Category {
  services: Service[];
}

export interface BookingInput {
  brand_id: string;
  service_id: string | null;
  customer_name: string;
  phone: string;
  city: string | null;
  preferred_date: string;
  preferred_time: string;
  notes: string | null;
}
