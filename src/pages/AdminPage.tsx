
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight, Building2, CalendarDays, Check, CircleAlert, Users,
  ExternalLink, ImagePlus, Layers3, LogOut, Palette, Plus,
  RefreshCw, Save, ShieldCheck, Sparkles, Store, Trash2, X
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Brand } from '@/lib/types';
import UserManagementPanel from '@/components/admin/UserManagementPanel';

type Tab = 'brands' | 'catalog' | 'bookings' | 'reports' | 'identity' | 'users' | 'approvals';

type CategoryRow = {
  id: string;
  brand_id: string;
  slug: string;
  name_ar: string;
  tagline_ar: string;
  description_ar: string;
  image_url: string | null;
  icon: string;
  gradient: string;
  sort_order: number;
  is_active: boolean;
};

type ServiceRow = {
  id: string;
  brand_id: string;
  category_id: string;
  name_ar: string;
  description_ar: string;
  price_from: number;
  price_before: number | null;
  sale_price: number | null;
  image_urls: string[];
  is_active: boolean;
  availability_status: 'available' | 'temporarily_unavailable' | 'reserved';
  duration_minutes: number | null;
  is_package: boolean;
};

type BookingRow = {
  id: string;
  customer_name: string;
  phone: string;
  city: string | null;
  preferred_date: string;
  preferred_time: string;
  status: string;
  created_at: string;
  service_id: string | null;
};

type ChangeRequestRow = {
  id: string;
  brand_id: string;
  requested_by: string;
  target_table: string;
  target_id: string | null;
  action: string;
  payload: Record<string, unknown>;
  status: 'pending' | 'approved' | 'rejected';
  admin_note: string | null;
  requested_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
};

const inputClass =
  'w-full rounded-xl border border-[#e7ded3] bg-white px-4 py-3 text-sm text-[#26171d] outline-none transition focus:border-[#b9975b] focus:ring-2 focus:ring-[#b9975b]/15';

const panelClass =
  'rounded-2xl border border-[#e7ded3] bg-white shadow-[0_10px_30px_rgba(48,29,35,.045)]';

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetBusy, setResetBusy] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const [isPlatformAdmin, setIsPlatformAdmin] = useState(false);
  const [brandAccess, setBrandAccess] = useState<Record<string, Record<string, boolean>>>({});
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedBrandId, setSelectedBrandId] = useState('');
  const [tab, setTab] = useState<Tab>('brands');
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [reportSummary, setReportSummary] = useState<Record<string, number> | null>(null);
  const [changeRequests, setChangeRequests] = useState<ChangeRequestRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showBrandForm, setShowBrandForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [categoryEditor, setCategoryEditor] = useState<CategoryRow | null>(null);
  const [serviceEditor, setServiceEditor] = useState<ServiceRow | null>(null);

  const [brandForm, setBrandForm] = useState({
    name: '',
    slug: '',
    industry: '',
    description: '',
    phone: '',
    whatsapp: '',
    logo_url: '',
    cover_url: '',
    primary: '#651b2b',
    secondary: '#d4af37',
    facebook: '',
    instagram: '',
    tiktok: '',
  });

  const [categoryForm, setCategoryForm] = useState({
    name_ar: '',
    slug: '',
    tagline_ar: '',
    description_ar: '',
  });

  const [serviceForm, setServiceForm] = useState({
    category_id: '',
    name_ar: '',
    description_ar: '',
    price_from: '',
    duration_minutes: '',
    is_package: false,
    image_urls: [] as string[],
  });

  const [editForm, setEditForm] = useState({
    name: '',
    industry: '',
    description: '',
    phone: '',
    whatsapp: '',
    logo_url: '',
    cover_url: '',
    primary: '#651b2b',
    secondary: '#d4af37',
    facebook: '',
    instagram: '',
    tiktok: '',
    hero_tagline: '',
    about_title: '',
    about_text: '',
    footer_note: '',
    show_stats: true,
    show_categories: true,
    hero_background: '#651b2b', hero_text_color: '#ffffff', page_background: '#f7f1e8', card_background: '#ffffff', footer_background: '#21151c',
    section_title: 'الأقسام والخدمات', section_description: 'اختر القسم لاستعراض التفاصيل والخدمات المتاحة.',
  });

  const selectedBrand = useMemo(
    () => brands.find((b) => b.id === selectedBrandId) ?? null,
    [brands, selectedBrandId]
  );

  const can = (permission: string) =>
    isPlatformAdmin || brandAccess[selectedBrandId]?.[permission] === true;

  // إرسال طلب تعديل إلى مدير المنصة
  const submitChangeRequest = async (params: {
    brandId: string;
    targetTable: 'brands' | 'categories' | 'services' | 'branches';
    targetId?: string | null;
    action: 'create' | 'update' | 'archive' | 'delete';
    payload: Record<string, unknown>;
  }) => {
    if (!session?.user) {
      throw new Error('يجب تسجيل الدخول أولاً.');
    }

    const { error: requestError } = await supabase
      .from('change_requests')
      .insert({
        brand_id: params.brandId,
        requested_by: session.user.id,
        target_table: params.targetTable,
        target_id: params.targetId ?? null,
        action: params.action,
        payload: params.payload,
        status: 'pending',
      });

    if (requestError) {
      throw requestError;
    }
  };

  // تحميل طلبات التعديل - لمدير المنصة فقط
  const loadChangeRequests = useCallback(async () => {
    if (!isPlatformAdmin) {
      setChangeRequests([]);
      return;
    }

    const { data, error: requestError } = await supabase
      .from('change_requests')
      .select('*')
      .order('requested_at', { ascending: false });

    if (requestError) {
      setError(requestError.message);
      return;
    }

    setChangeRequests((data ?? []) as ChangeRequestRow[]);
  }, [isPlatformAdmin]);

  // الموافقة على طلب أو رفضه
  const reviewChangeRequest = async (
    requestId: string,
    decision: 'approve' | 'reject'
  ) => {
    if (!isPlatformAdmin) {
      setError('غير مسموح إلا لمدير المنصة بمراجعة الطلبات.');
      return;
    }

    const note = window.prompt(
      decision === 'approve'
        ? 'اكتب ملاحظات الموافقة (اختياري):'
        : 'اكتب سبب رفض الطلب:'
    );

    if (note === null) return;

    setBusy(true);
    setError('');
    setMessage('');

    let reviewError: { message: string } | null = null;

    if (decision === 'approve') {
      const result = await supabase.rpc('approve_change_request', {
        p_request_id: requestId,
        p_admin_note: note.trim() || null,
      });

      reviewError = result.error;
    } else {
      const result = await supabase.rpc('reject_change_request', {
        p_request_id: requestId,
        p_admin_note: note.trim() || null,
      });

      reviewError = result.error;
    }

    setBusy(false);

    if (reviewError) {
      setError(reviewError.message);
      return;
    }

    setMessage(
      decision === 'approve'
        ? 'تمت الموافقة على الطلب.'
        : 'تم رفض الطلب.'
    );

    await loadChangeRequests();
  };

  useEffect(() => {
    if (isPlatformAdmin) {
      void loadChangeRequests();
    } else {
      setChangeRequests([]);
    }
  }, [isPlatformAdmin, loadChangeRequests]);

  const loadWorkspace = useCallback(async (userId: string) => {
    setLoading(true);
    setError('');

    const adminResult = await supabase
      .from('platform_admins')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle();

    const admin = Boolean(adminResult.data?.user_id);
    setIsPlatformAdmin(admin);

    let brandRows: Brand[] = [];

    if (admin) {
      setBrandAccess({});
      const result = await supabase
        .from('brands')
        .select('*')
        .order('created_at', { ascending: false });

      if (result.error) setError(result.error.message);
      brandRows = (result.data ?? []) as Brand[];
    } else {
      const memberships = await supabase
        .from('brand_members')
        .select('brand_id,permissions,is_active')
        .eq('user_id', userId)
        .eq('is_active', true);

      if (memberships.error) setError(memberships.error.message);
      const activeMemberships = (memberships.data ?? []) as { brand_id: string; permissions: Record<string, boolean> | null; is_active: boolean }[];
      setBrandAccess(Object.fromEntries(activeMemberships.map((item) => [item.brand_id, item.permissions ?? {}])));
      const ids = activeMemberships.map((item) => item.brand_id);

      if (ids.length) {
        const result = await supabase
          .from('brands')
          .select('*')
          .in('id', ids)
          .order('created_at', { ascending: false });

        if (result.error) setError(result.error.message);
        brandRows = (result.data ?? []) as Brand[];
      }
    }

    setBrands(brandRows);

    setSelectedBrandId((current) =>
      brandRows.some((b) => b.id === current)
        ? current
        : (brandRows[0]?.id ?? '')
    );

    setLoading(false);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);

      if (data.session?.user) {
        void loadWorkspace(data.session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);

        if (nextSession?.user) {
          void loadWorkspace(nextSession.user.id);
        } else {
          setBrands([]);
          setIsPlatformAdmin(false);
          setBrandAccess({});
          setChangeRequests([]);
          setLoading(false);
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, [loadWorkspace]);

  const loadBrandData = useCallback(async (brandId: string) => {
    if (!brandId) {
      setCategories([]);
      setServices([]);
      setBookings([]);
      setReportSummary(null);
      return;
    }

    const [catRes, serviceRes, bookingRes] = await Promise.all([
      supabase
        .from('categories')
        .select(
          'id,brand_id,slug,name_ar,tagline_ar,description_ar,image_url,icon,gradient,sort_order,is_active'
        )
        .eq('brand_id', brandId)
        .order('sort_order'),

      supabase
        .from('services')
        .select(
          'id,brand_id,category_id,name_ar,description_ar,price_from,price_before,sale_price,image_urls,is_active,availability_status,duration_minutes,is_package'
        )
        .eq('brand_id', brandId)
        .order('name_ar'),

      supabase
        .from('bookings')
        .select(
          'id,customer_name,phone,city,preferred_date,preferred_time,status,created_at,service_id'
        )
        .eq('brand_id', brandId)
        .order('created_at', { ascending: false })
        .limit(100),
    ]);

    if (catRes.error) setError(catRes.error.message);
    if (serviceRes.error) setError(serviceRes.error.message);
    if (bookingRes.error) setError(bookingRes.error.message);

    setCategories((catRes.data ?? []) as CategoryRow[]);
    setServices((serviceRes.data ?? []) as ServiceRow[]);
    setBookings((bookingRes.data ?? []) as BookingRow[]);

    if (isPlatformAdmin || brandAccess[brandId]?.['reports.view'] === true) {
      const reportResult = await supabase.rpc('get_brand_report_summary', { target_brand: brandId });
      if (reportResult.error) setError(reportResult.error.message);
      setReportSummary((reportResult.data ?? null) as Record<string, number> | null);
    } else {
      setReportSummary(null);
    }

    setEditForm({
      name: selectedBrand?.name ?? '',
      industry: selectedBrand?.industry ?? '',
      description: selectedBrand?.description ?? '',
      phone: selectedBrand?.phone ?? '',
      whatsapp: selectedBrand?.whatsapp ?? '',
      logo_url: selectedBrand?.logo_url ?? '',
      cover_url: selectedBrand?.cover_url ?? '',
      primary: selectedBrand?.theme?.primary ?? '#651b2b',
      secondary: selectedBrand?.theme?.secondary ?? '#d4af37',
      facebook: selectedBrand?.social_links?.facebook ?? '',
      instagram: selectedBrand?.social_links?.instagram ?? '',
      tiktok: selectedBrand?.social_links?.tiktok ?? '',
      hero_tagline: typeof selectedBrand?.page_content?.hero_tagline === 'string' ? selectedBrand.page_content.hero_tagline : '',
      about_title: typeof selectedBrand?.page_content?.about_title === 'string' ? selectedBrand.page_content.about_title : '',
      about_text: typeof selectedBrand?.page_content?.about_text === 'string' ? selectedBrand.page_content.about_text : '',
      footer_note: typeof selectedBrand?.page_content?.footer_note === 'string' ? selectedBrand.page_content.footer_note : '',
      show_stats: selectedBrand?.page_content?.show_stats !== false,
      show_categories: selectedBrand?.page_content?.show_categories !== false,
      hero_background: typeof selectedBrand?.page_content?.hero_background === 'string' ? selectedBrand.page_content.hero_background : (selectedBrand?.theme?.primary ?? '#651b2b'),
      hero_text_color: typeof selectedBrand?.page_content?.hero_text_color === 'string' ? selectedBrand.page_content.hero_text_color : '#ffffff',
      page_background: typeof selectedBrand?.page_content?.page_background === 'string' ? selectedBrand.page_content.page_background : '#f7f1e8',
      card_background: typeof selectedBrand?.page_content?.card_background === 'string' ? selectedBrand.page_content.card_background : '#ffffff',
      footer_background: typeof selectedBrand?.page_content?.footer_background === 'string' ? selectedBrand.page_content.footer_background : '#21151c',
      section_title: typeof selectedBrand?.page_content?.section_title === 'string' ? selectedBrand.page_content.section_title : 'الأقسام والخدمات',
      section_description: typeof selectedBrand?.page_content?.section_description === 'string' ? selectedBrand.page_content.section_description : 'اختر القسم لاستعراض التفاصيل والخدمات المتاحة.',
    });
  }, [selectedBrand, isPlatformAdmin, brandAccess]);

  useEffect(() => {
    void loadBrandData(selectedBrandId);
  }, [selectedBrandId, loadBrandData]);

  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');

    const { error: authError } =
      await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

    if (authError) setError(authError.message);

    setBusy(false);
  };

  const sendPasswordReset = async () => {
    if (!email.trim()) {
      setError('اكتب البريد الإلكتروني أولاً لإرسال رابط تعيين كلمة المرور.');
      return;
    }
    setResetBusy(true);
    setError('');
    setResetMessage('');
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback`,
    });
    if (resetError) setError(resetError.message);
    else setResetMessage('تم إرسال رابط تعيين كلمة المرور إلى بريدك الإلكتروني. افتح الرابط من نفس الجهاز لإكمال العملية.');
    setResetBusy(false);
  };

  const createBrand = async (event: FormEvent) => {
    event.preventDefault();

    if (!session?.user || !isPlatformAdmin) return;

    setBusy(true);
    setError('');
    setMessage('');

    const slug = brandForm.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');

    const { data, error: insertError } = await supabase
      .from('brands')
      .insert({
        name: brandForm.name.trim(),
        slug,
        industry: brandForm.industry.trim() || null,
        description: brandForm.description.trim() || null,
        phone: brandForm.phone.trim() || null,
        whatsapp: brandForm.whatsapp.trim() || null,
        logo_url: brandForm.logo_url.trim() || null,
        cover_url: brandForm.cover_url.trim() || null,
        social_links: {
          facebook: brandForm.facebook.trim(),
          instagram: brandForm.instagram.trim(),
          tiktok: brandForm.tiktok.trim(),
        },
        theme: {
          primary: brandForm.primary,
          secondary: brandForm.secondary,
          background: '#f7f1e8',
          surface: '#ffffff',
          text: '#24151a',
          font: 'Cairo',
          layout: 'editorial',
        },
        status: 'active',
      })
      .select('*')
      .single();

    if (insertError) {
      setError(insertError.message);
      setBusy(false);
      return;
    }

    const { error: memberError } = await supabase
      .from('brand_members')
      .insert({
        brand_id: data.id,
        user_id: session.user.id,
        role: 'owner',
        is_active: true,
        permissions: {
          'brand.view': true,
          'brand.settings': true,
          'catalog.view': true,
          'catalog.manage': true,
          'bookings.view': true,
          'bookings.manage': true,
          'reports.view': true,
          'team.manage': true,
        },
      });

    if (memberError) {
      setError(
        `تم إنشاء البراند لكن تعذر ربط عضويتك: ${memberError.message}`
      );
    } else {
      setMessage('تم إنشاء البراند وإضافة حسابك كمالك له.');
      setShowBrandForm(false);

      setBrandForm({
        name: '',
        slug: '',
        industry: '',
        description: '',
        phone: '',
        whatsapp: '',
        logo_url: '',
        cover_url: '',
        primary: '#651b2b',
        secondary: '#d4af37',
        facebook: '',
        instagram: '',
        tiktok: '',
      });
    }

    await loadWorkspace(session.user.id);
    setSelectedBrandId(data.id);
    setBusy(false);
  };

  
  const saveBrand = async (event: FormEvent) => {
    event.preventDefault();

    if (!can('brand.settings')) { setError('ليس لديك صلاحية تعديل بيانات البراند.'); return; }
    if (!selectedBrand) return;

    setBusy(true);
    setError('');
    setMessage('');

    const payload = {
      name: editForm.name.trim(),
      industry: editForm.industry.trim() || null,
      description: editForm.description.trim() || null,
      phone: editForm.phone.trim() || null,
      whatsapp: editForm.whatsapp.trim() || null,
      logo_url: editForm.logo_url.trim() || null,
      cover_url: editForm.cover_url.trim() || null,
      social_links: {
        facebook: editForm.facebook.trim(),
        instagram: editForm.instagram.trim(),
        tiktok: editForm.tiktok.trim(),
      },
      theme: {
        ...selectedBrand.theme,
        primary: editForm.primary,
        secondary: editForm.secondary,
      },
      page_content: {
        ...(selectedBrand.page_content ?? {}),
        hero_tagline: editForm.hero_tagline.trim(),
        about_title: editForm.about_title.trim(),
        about_text: editForm.about_text.trim(),
        footer_note: editForm.footer_note.trim(),
        show_stats: editForm.show_stats,
        show_categories: editForm.show_categories,
        hero_background: editForm.hero_background, hero_text_color: editForm.hero_text_color,
        page_background: editForm.page_background, card_background: editForm.card_background, footer_background: editForm.footer_background,
        section_title: editForm.section_title.trim(), section_description: editForm.section_description.trim(),
      },
    };

    try {
      if (isPlatformAdmin) {
        const { error: updateError } = await supabase
          .from('brands')
          .update(payload)
          .eq('id', selectedBrand.id);

        if (updateError) throw updateError;

        setMessage('تم حفظ بيانات وهوية البراند بنجاح.');

        if (session?.user) {
          await loadWorkspace(session.user.id);
        }
      } else {
        await submitChangeRequest({
          brandId: selectedBrand.id,
          targetTable: 'brands',
          targetId: selectedBrand.id,
          action: 'update',
          payload,
        });

        setMessage('تم إرسال طلب تعديل هوية البراند إلى مدير المنصة. لن تظهر التغييرات إلا بعد الموافقة.');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'تعذر حفظ التعديلات.'
      );
    } finally {
      setBusy(false);
    }
  };


  
  const addCategory = async (event: FormEvent) => {
    event.preventDefault();

    if (!can('catalog.manage')) { setError('ليس لديك صلاحية إدارة الأقسام والخدمات.'); return; }
    if (!selectedBrand) return;

    setBusy(true);
    setError('');
    setMessage('');

    const slug = categoryForm.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');

    const payload = {
      name_ar: categoryForm.name_ar.trim(),
      slug: `${selectedBrand.slug}-${slug}`,
      tagline_ar: categoryForm.tagline_ar.trim(),
      description_ar: categoryForm.description_ar.trim(),
      icon: 'sparkles',
      gradient: 'from-[#7a1f2b] to-[#2b070d]',
      sort_order: categories.length + 1,
    };

    try {
      if (isPlatformAdmin) {
        const { error: insertError } = await supabase
          .from('categories')
          .insert({
            brand_id: selectedBrand.id,
            ...payload,
          });

        if (insertError) throw insertError;

        setMessage('تمت إضافة القسم بنجاح.');
        await loadBrandData(selectedBrand.id);
      } else {
        await submitChangeRequest({
          brandId: selectedBrand.id,
          targetTable: 'categories',
          action: 'create',
          payload,
        });

        setMessage('تم إرسال طلب إضافة القسم إلى مدير المنصة. سيظهر القسم بعد الموافقة.');
      }

      setShowCategoryForm(false);

      setCategoryForm({
        name_ar: '',
        slug: '',
        tagline_ar: '',
        description_ar: '',
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'تعذرت إضافة القسم.'
      );
    } finally {
      setBusy(false);
    }
  };


  
  const addService = async (event: FormEvent) => {
    event.preventDefault();

    if (!can('catalog.manage')) { setError('ليس لديك صلاحية إدارة الأقسام والخدمات.'); return; }
    if (!selectedBrand) return;

    if (!serviceForm.category_id) {
      setError('اختر القسم الذي ستضاف إليه الخدمة.');
      return;
    }

    if (!serviceForm.name_ar.trim()) {
      setError('اكتب اسم الخدمة.');
      return;
    }

    if (
      serviceForm.price_from.trim() === '' ||
      !Number.isFinite(Number(serviceForm.price_from)) ||
      Number(serviceForm.price_from) < 0
    ) {
      setError('اكتب سعرًا صحيحًا للخدمة.');
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');

    const payload = {
      category_id: serviceForm.category_id,
      name_ar: serviceForm.name_ar.trim(),
      description_ar: serviceForm.description_ar.trim(),
      price_from: Number(serviceForm.price_from),
      duration_minutes: serviceForm.duration_minutes
        ? Number(serviceForm.duration_minutes)
        : null,
      is_package: serviceForm.is_package,
      sort_order: services.length + 1,
      item_type: 'service',
      price_before: null,
      sale_price: null,
      image_urls: serviceForm.image_urls,
      is_active: true,
      track_inventory: false,
      stock_quantity: 0,
    };

    try {
      if (isPlatformAdmin) {
        const { error: insertError } = await supabase
          .from('services')
          .insert({
            brand_id: selectedBrand.id,
            ...payload,
          });

        if (insertError) throw insertError;

        setMessage('تمت إضافة الخدمة بنجاح.');
        await loadBrandData(selectedBrand.id);
      } else {
        await submitChangeRequest({
          brandId: selectedBrand.id,
          targetTable: 'services',
          action: 'create',
          payload,
        });

        setMessage('تم إرسال طلب إضافة الخدمة إلى مدير المنصة. ستظهر الخدمة بعد الموافقة.');
      }

      setShowServiceForm(false);

      setServiceForm({
        category_id: '',
        name_ar: '',
        description_ar: '',
        price_from: '',
        duration_minutes: '',
        is_package: false,
        image_urls: [],
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'تعذرت إضافة الخدمة.'
      );
    } finally {
      setBusy(false);
    }
  };


  const uploadBrandImage = async (file: File, folder: 'brand' | 'categories' | 'services') => {
    if (!selectedBrand) throw new Error('اختر براند أولاً.');
    if (!file.type.startsWith('image/')) throw new Error('اختر ملف صورة صالحاً.');
    if (file.size > 8 * 1024 * 1024) throw new Error('حجم الصورة أكبر من 8 ميجابايت.');
    const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const filePath = `${selectedBrand.id}/${folder}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from('brand-assets')
      .upload(filePath, file, { upsert: false, contentType: file.type });
    if (uploadError) throw uploadError;
    const { data } = supabase.storage.from('brand-assets').getPublicUrl(filePath);
    return data.publicUrl;
  };

  const saveCategoryEditor = async () => {
    if (!can('catalog.manage')) { setError('ليس لديك صلاحية إدارة الأقسام والخدمات.'); return; }
    if (!selectedBrand || !categoryEditor) return;
    setBusy(true); setError(''); setMessage('');
    const payload = {
      name_ar: categoryEditor.name_ar.trim(),
      slug: categoryEditor.slug.trim(),
      tagline_ar: categoryEditor.tagline_ar.trim(),
      description_ar: categoryEditor.description_ar.trim(),
      image_url: categoryEditor.image_url || null,
      icon: categoryEditor.icon || 'sparkles',
      gradient: categoryEditor.gradient || 'from-[#7a1f2b] to-[#2b070d]',
      sort_order: Number(categoryEditor.sort_order) || 0,
      is_active: categoryEditor.is_active,
    };
    try {
      if (isPlatformAdmin) {
        const { error: updateError } = await supabase.from('categories').update(payload).eq('id', categoryEditor.id).eq('brand_id', selectedBrand.id);
        if (updateError) throw updateError;
        setMessage('تم حفظ تعديلات القسم.');
        await loadBrandData(selectedBrand.id);
      } else {
        await submitChangeRequest({ brandId: selectedBrand.id, targetTable: 'categories', targetId: categoryEditor.id, action: 'update', payload });
        setMessage('تم إرسال طلب تعديل القسم لمدير المنصة.');
      }
      setCategoryEditor(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ القسم.');
    } finally { setBusy(false); }
  };

  const saveServiceEditor = async () => {
    if (!can('catalog.manage')) { setError('ليس لديك صلاحية إدارة الأقسام والخدمات.'); return; }
    if (!selectedBrand || !serviceEditor) return;
    const basePrice = Number(serviceEditor.price_from);
    const beforePrice = serviceEditor.price_before === null ? null : Number(serviceEditor.price_before);
    const salePrice = serviceEditor.sale_price === null ? null : Number(serviceEditor.sale_price);
    if (!serviceEditor.name_ar.trim() || !Number.isFinite(basePrice) || basePrice < 0) {
      setError('راجع اسم الخدمة والسعر الأساسي.'); return;
    }
    if (beforePrice !== null && (!Number.isFinite(beforePrice) || beforePrice < 0)) {
      setError('السعر قبل الخصم غير صحيح.'); return;
    }
    if (salePrice !== null && (!Number.isFinite(salePrice) || salePrice < 0)) {
      setError('السعر بعد الخصم غير صحيح.'); return;
    }
    setBusy(true); setError(''); setMessage('');
    const payload = {
      category_id: serviceEditor.category_id,
      name_ar: serviceEditor.name_ar.trim(),
      description_ar: serviceEditor.description_ar.trim(),
      price_from: salePrice ?? basePrice,
      price_before: beforePrice,
      sale_price: salePrice,
      duration_minutes: serviceEditor.duration_minutes === null ? null : Number(serviceEditor.duration_minutes),
      is_package: serviceEditor.is_package,
      image_urls: serviceEditor.image_urls,
      is_active: serviceEditor.is_active,
      availability_status: serviceEditor.availability_status || 'available',
    };
    try {
      if (isPlatformAdmin) {
        const { error: updateError } = await supabase.from('services').update(payload).eq('id', serviceEditor.id).eq('brand_id', selectedBrand.id);
        if (updateError) throw updateError;
        setMessage('تم حفظ تعديلات الخدمة.');
        await loadBrandData(selectedBrand.id);
      } else {
        await submitChangeRequest({ brandId: selectedBrand.id, targetTable: 'services', targetId: serviceEditor.id, action: 'update', payload });
        setMessage('تم إرسال طلب تعديل الخدمة لمدير المنصة.');
      }
      setServiceEditor(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ الخدمة.');
    } finally { setBusy(false); }
  };

  const archiveCatalogItem = async (kind: 'categories' | 'services', id: string, name: string) => {
    if (!can('catalog.manage')) { setError('ليس لديك صلاحية إدارة الأقسام والخدمات.'); return; }
    if (!selectedBrand) return;
    if (!window.confirm(`هل تريد إخفاء "${name}" من الموقع؟ يمكنك إعادته لاحقاً من التعديل.`)) return;
    setBusy(true); setError(''); setMessage('');
    try {
      if (isPlatformAdmin) {
        const { error: archiveError } = await supabase.from(kind).update({ is_active: false, archived_at: new Date().toISOString() }).eq('id', id).eq('brand_id', selectedBrand.id);
        if (archiveError) throw archiveError;
        setMessage('تم إخفاء العنصر من الموقع.');
        await loadBrandData(selectedBrand.id);
      } else {
        await submitChangeRequest({ brandId: selectedBrand.id, targetTable: kind, targetId: id, action: 'archive', payload: {} });
        setMessage('تم إرسال طلب إخفاء العنصر لمدير المنصة.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر إخفاء العنصر.');
    } finally { setBusy(false); }
  };

  const setServiceAvailability = async (service: ServiceRow, status: ServiceRow['availability_status']) => {
    if (!can('catalog.manage') || !selectedBrand) { setError('ليس لديك صلاحية إدارة الخدمات.'); return; }
    setBusy(true); setError(''); setMessage('');
    try {
      if (isPlatformAdmin) {
        const { error: updateError } = await supabase.from('services').update({ availability_status: status }).eq('id', service.id).eq('brand_id', selectedBrand.id);
        if (updateError) throw updateError;
        setMessage(status === 'reserved' ? 'تم تحديد الخدمة كمحجوزة.' : status === 'temporarily_unavailable' ? 'تم تحديد الخدمة كغير متاحة مؤقتاً.' : 'الخدمة متاحة الآن.');
        await loadBrandData(selectedBrand.id);
      } else {
        await submitChangeRequest({ brandId: selectedBrand.id, targetTable: 'services', targetId: service.id, action: 'update', payload: { availability_status: status } });
        setMessage('تم إرسال طلب تغيير حالة الخدمة لمدير المنصة.');
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'تعذر تغيير حالة الخدمة.'); }
    finally { setBusy(false); }
  };

  const toggleServiceVisibility = async (service: ServiceRow) => {
    if (!can('catalog.manage') || !selectedBrand) { setError('ليس لديك صلاحية إدارة الخدمات.'); return; }
    const next = !service.is_active;
    setBusy(true); setError(''); setMessage('');
    try {
      if (isPlatformAdmin) {
        const { error: updateError } = await supabase.from('services').update({ is_active: next, archived_at: next ? null : new Date().toISOString() }).eq('id', service.id).eq('brand_id', selectedBrand.id);
        if (updateError) throw updateError;
        setMessage(next ? 'تم إظهار الخدمة على الموقع.' : 'تم إخفاء الخدمة من الموقع.');
        await loadBrandData(selectedBrand.id);
      } else {
        await submitChangeRequest({ brandId: selectedBrand.id, targetTable: 'services', targetId: service.id, action: 'update', payload: { is_active: next } });
        setMessage(next ? 'تم إرسال طلب إظهار الخدمة.' : 'تم إرسال طلب إخفاء الخدمة.');
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'تعذر تغيير ظهور الخدمة.'); }
    finally { setBusy(false); }
  };

  const deleteService = async (service: ServiceRow) => {
    if (!can('catalog.manage') || !selectedBrand) { setError('ليس لديك صلاحية إدارة الخدمات.'); return; }
    if (!window.confirm(`هل تريد حذف "${service.name_ar}" نهائياً؟ لا يمكن التراجع عن الحذف.`)) return;
    setBusy(true); setError(''); setMessage('');
    try {
      if (isPlatformAdmin) {
        const { error: deleteError } = await supabase.from('services').delete().eq('id', service.id).eq('brand_id', selectedBrand.id);
        if (deleteError) throw deleteError;
        setMessage('تم حذف الخدمة نهائياً.');
        await loadBrandData(selectedBrand.id);
      } else {
        await submitChangeRequest({ brandId: selectedBrand.id, targetTable: 'services', targetId: service.id, action: 'delete', payload: {} });
        setMessage('تم إرسال طلب حذف الخدمة لمدير المنصة.');
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'تعذر حذف الخدمة.'); }
    finally { setBusy(false); }
  };

  const updateBookingStatus = async (id: string, status: string) => {
    if (!can('bookings.manage')) { setError('ليس لديك صلاحية تعديل الحجوزات.'); return; }
    const { error: updateError } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', id);

    if (updateError) {
      setError(updateError.message);
    } else if (selectedBrand) {
      await loadBrandData(selectedBrand.id);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.hash = '';
  };

  if (!session) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#100d10] px-4 py-12 text-stone-100"
      >
        <div className="mx-auto max-w-md">
          <a
            href="#"
            className="mb-8 inline-flex items-center gap-2 text-sm text-amber-300"
          >
            <ArrowRight size={16} />
            العودة للمنصة
          </a>

          <div className="rounded-3xl border border-amber-500/20 bg-[#1b171c] p-7 shadow-2xl shadow-black/30 sm:p-9">
            <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/10 text-amber-300">
              <ShieldCheck size={28} />
            </div>

            <p className="text-xs font-bold tracking-[0.25em] text-amber-300">
              ONE STOP SHOP
            </p>

            <h1 className="mt-3 text-3xl font-black">بوابة الإدارة</h1>

            <p className="mt-3 text-sm leading-7 text-stone-400">
              سجّل الدخول بحساب الإدارة أو حساب مالك البراند.
            </p>

            <form onSubmit={signIn} className="mt-8 space-y-4">
              <label className="block text-sm">
                البريد الإلكتروني
                <input
                  className={`${inputClass} mt-2`}
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  dir="ltr"
                  autoComplete="username"
                />
              </label>

              <label className="block text-sm">
                كلمة المرور
                <input
                  className={`${inputClass} mt-2`}
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  dir="ltr"
                  autoComplete="current-password"
                />
              </label>

              {error && (
                <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-300">
                  {error}
                </p>
              )}

              <button
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 font-bold text-stone-950 transition hover:bg-amber-300 disabled:opacity-60"
              >
                {busy ? 'جارٍ تسجيل الدخول…' : 'تسجيل الدخول'}
                <ArrowRight size={17} />
              </button>
              <div className="flex flex-col items-center gap-2">
                <button type="button" onClick={() => void sendPasswordReset()} disabled={resetBusy} className="text-sm font-bold text-amber-300 underline underline-offset-4 disabled:opacity-50">
                  {resetBusy ? 'جارٍ إرسال الرابط…' : 'نسيت كلمة المرور؟ إرسال رابط تعيين جديد'}
                </button>
                {resetMessage && <p className="rounded-xl bg-emerald-500/10 p-3 text-center text-xs leading-6 text-emerald-200">{resetMessage}</p>}
              </div>
            </form>

            <p className="mt-5 text-xs leading-6 text-stone-500">
              الحسابات تُنشأ من Supabase Auth بواسطة مدير المنصة. لا يوجد
              تسجيل عام مفتوح.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: LucideIcon }[] = [
    ...(can('brand.view') ? [{ id: 'brands' as Tab, label: 'البراندات', icon: Store }] : []),
    ...(can('catalog.view') ? [{ id: 'catalog' as Tab, label: 'الأقسام والخدمات', icon: Layers3 }] : []),
    ...(can('bookings.view') ? [{ id: 'bookings' as Tab, label: 'الحجوزات', icon: CalendarDays }] : []),
    ...(can('reports.view') ? [{ id: 'reports' as Tab, label: 'التقارير', icon: CalendarDays }] : []),
    ...(can('brand.settings') ? [{ id: 'identity' as Tab, label: 'الهوية والتصميم', icon: Palette }] : []),
    ...(isPlatformAdmin || can('team.manage') ? [{ id: 'users' as Tab, label: 'إدارة المستخدمين', icon: Users }] : []),
    ...(isPlatformAdmin
      ? [
          {
            id: 'approvals' as Tab,
            label: `طلبات الموافقة (${
              changeRequests.filter((r) => r.status === 'pending').length
            })`,
            icon: ShieldCheck,
          },
        ]
      : []),
  ];
  const activeTab = tabs.some((item) => item.id === tab) ? tab : (tabs[0]?.id ?? 'brands');

  return (
    <div dir="rtl" className="min-h-screen bg-[#f7f2eb] text-[#26171d]">
      <header className="sticky top-0 z-30 border-b border-[#e7ded3] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#241820] text-amber-300">
              <Sparkles size={21} />
            </div>

            <div>
              <p className="font-black tracking-wide">ONE STOP SHOP</p>
              <p className="text-xs text-stone-500">مركز إدارة المنصة</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-stone-500 sm:block">
              {session.user.email}
            </span>

            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
              {isPlatformAdmin ? 'مدير المنصة' : 'حساب براند'}
            </span>

            <button
              onClick={signOut}
              className="rounded-xl border border-stone-200 p-2.5 text-stone-600 hover:bg-stone-50"
              title="تسجيل الخروج"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-amber-700">
              CONTROL CENTER / 01
            </p>

            <h1 className="mt-2 text-3xl font-black sm:text-4xl">
              إدارة أعمالك من مكان واحد
            </h1>

            <p className="mt-2 text-sm text-stone-500">
              إدارة البراندات، الهوية، الأقسام، الخدمات والحجوزات بصلاحيات
              منفصلة.
            </p>
          </div>

          {isPlatformAdmin && (
            <button
              onClick={() => setShowBrandForm(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#241820] px-5 py-3 text-sm font-bold text-amber-200 shadow-lg hover:bg-[#392633]"
            >
              <Plus size={17} />
              إضافة براند جديد
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />
            {error}
            <button className="mr-auto" onClick={() => setError('')}>
              <X size={16} />
            </button>
          </div>
        )}

        {message && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            <Check size={17} />
            {message}
            <button className="mr-auto" onClick={() => setMessage('')}>
              <X size={16} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl bg-white p-10 text-center text-stone-500">
            <RefreshCw className="mx-auto mb-3 animate-spin" />
            جارٍ تحميل مساحة العمل…
          </div>
        ) : brands.length === 0 ? (
          <div className={`${panelClass} p-10 text-center`}>
            <Building2 size={38} className="mx-auto text-stone-300" />

            <h2 className="mt-4 text-xl font-bold">
              لا توجد براندات مرتبطة بحسابك
            </h2>

            <p className="mt-2 text-sm text-stone-500">
              إذا كنت مدير المنصة، أضف بريدك إلى جدول platform_admins من
              Supabase أولاً. وإذا كنت صاحب براند، اطلب دعوة من مدير المنصة.
            </p>
          </div>
        ) : (
          <>
            <section className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {can('brand.view') && <div className={`${panelClass} p-5`}>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-stone-500">
                    البراندات المتاحة لحسابك
                  </span>
                  <Store className="text-amber-600" />
                </div>
                <p className="mt-3 text-3xl font-black">{brands.length}</p>
              </div>}

              {can('catalog.view') && <div className={`${panelClass} p-5`}>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-stone-500">
                    الأقسام في البراند المحدد
                  </span>
                  <Layers3 className="text-amber-600" />
                </div>
                <p className="mt-3 text-3xl font-black">
                  {categories.length}
                </p>
              </div>}

              {can('catalog.view') && <div className={`${panelClass} p-5`}>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-stone-500">
                    الخدمات والمنتجات
                  </span>
                  <Sparkles className="text-amber-600" />
                </div>
                <p className="mt-3 text-3xl font-black">
                  {services.length}
                </p>
              </div>}

              {can('bookings.view') && <div className={`${panelClass} p-5`}>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-stone-500">طلبات الحجز</span>
                  <CalendarDays className="text-amber-600" />
                </div>
                <p className="mt-3 text-3xl font-black">
                  {bookings.length}
                </p>
              </div>}
            </section>

            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {tabs.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setTab(id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                      activeTab === id
                        ? 'bg-[#241820] text-amber-200 shadow'
                        : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <Icon size={16} />
                    {label}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2 text-sm">
                <span className="text-stone-500">البراند الحالي</span>

                <select
                  className={`${inputClass} min-w-48`}
                  value={selectedBrandId}
                  onChange={(e) => setSelectedBrandId(e.target.value)}
                >
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {activeTab === 'brands' && (
              <section className="grid gap-4 lg:grid-cols-2">
                {brands.map((brand) => (
                  <article
                    key={brand.id}
                    className={`${panelClass} overflow-hidden`}
                  >
                    <div
                      className="h-2"
                      style={{
                        background: brand.theme?.primary ?? '#651b2b',
                      }}
                    />

                    <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-stone-100 text-2xl font-black text-stone-500">
                        {brand.logo_url ? (
                          <img
                            src={brand.logo_url}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          brand.name.slice(0, 1)
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-black">
                            {brand.name}
                          </h3>

                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                              brand.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {brand.status === 'active'
                              ? 'نشط'
                              : brand.status}
                          </span>
                        </div>

                        <p className="mt-1 text-xs text-stone-500">
                          /{brand.slug}{' '}
                          {brand.industry ? `• ${brand.industry}` : ''}
                        </p>

                        <p className="mt-2 line-clamp-2 text-sm text-stone-600">
                          {brand.description || 'لا يوجد وصف بعد.'}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedBrandId(brand.id);
                            setTab('identity');
                          }}
                          className="rounded-xl border border-stone-200 px-3 py-2 text-xs font-bold hover:bg-stone-50"
                        >
                          إدارة البراند
                        </button>

                        <a
                          href={`#/brand/${brand.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-xl bg-amber-100 p-2.5 text-amber-900"
                          title="فتح الصفحة"
                        >
                          <ExternalLink size={16} />
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </section>
            )}

            {activeTab === 'catalog' && (
              <section className={`${panelClass} p-5 sm:p-6`}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-black">
                      الأقسام والخدمات
                    </h2>
                    <p className="mt-1 text-sm text-stone-500">
                      كل قسم وخدمة مرتبطان بالبراند المحدد فقط.
                    </p>
                  </div>

                  {can('catalog.manage') && <div className="flex gap-2">
                    <button
                      onClick={() => setShowCategoryForm(true)}
                      className="inline-flex items-center gap-2 rounded-xl border border-stone-200 px-3 py-2.5 text-xs font-bold hover:bg-stone-50"
                    >
                      <Plus size={15} />
                      قسم جديد
                    </button>

                    <button
                      onClick={() => setShowServiceForm(true)}
                      disabled={!categories.length}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#241820] px-3 py-2.5 text-xs font-bold text-amber-200 disabled:opacity-40"
                    >
                      <Plus size={15} />
                      خدمة جديدة
                    </button>
                  </div>}
                </div>

                <div className="space-y-4">
                  {categories.map((cat) => (
                    <div key={cat.id} className={`rounded-xl border p-4 ${cat.is_active ? 'border-stone-200' : 'border-amber-200 bg-amber-50/50'}`}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                            {cat.image_url ? <img src={cat.image_url} alt={cat.name_ar} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-stone-400"><ImagePlus size={22} /></div>}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold">{cat.name_ar}</h3>
                              <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${cat.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>{cat.is_active ? 'ظاهر بالموقع' : 'مخفي'}</span>
                            </div>
                            <p className="mt-1 text-xs text-stone-500">{cat.tagline_ar} • {services.filter((item) => item.category_id === cat.id).length} خدمة</p>
                            <p className="mt-1 text-[11px] text-stone-400">{cat.slug}</p>
                          </div>
                        </div>
                        {can('catalog.manage') && <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={() => setCategoryEditor({ ...cat })} className="rounded-lg border border-stone-200 px-3 py-2 text-xs font-bold">تعديل القسم</button>
                          <button type="button" onClick={() => void archiveCatalogItem('categories', cat.id, cat.name_ar)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700"><Trash2 size={13} className="ml-1 inline" /> إخفاء</button>
                        </div>}
                      </div>
                      <div className="mt-3 divide-y divide-stone-100">
                        {services.filter((item) => item.category_id === cat.id).map((service) => (
                          <div key={service.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                            <div className="flex min-w-0 items-center gap-3">
                              {service.image_urls?.[0] ? <img src={service.image_urls[0]} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-stone-100 text-stone-400"><ImagePlus size={18} /></div>}
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold">{service.name_ar}{service.is_package ? ' · باقة' : ''}</span>
                                  {!service.is_active ? <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] text-stone-700">مخفي</span> : service.availability_status === 'reserved' ? <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] text-blue-800">محجوز</span> : service.availability_status === 'temporarily_unavailable' ? <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] text-orange-800">غير متاح مؤقتاً</span> : <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] text-green-800">متاح</span>}
                                </div>
                                <div className="mt-1 text-xs text-stone-500">
                                  {service.price_before && service.sale_price ? <><span className="ml-2 line-through">{Number(service.price_before).toLocaleString('ar-EG')} ج.م</span><strong className="text-amber-700">{Number(service.sale_price).toLocaleString('ar-EG')} ج.م</strong></> : <strong className="text-amber-700">{Number(service.price_from).toLocaleString('ar-EG')} ج.م</strong>}
                                </div>
                              </div>
                            </div>
                            {can('catalog.manage') && <div className="flex gap-2">
                              <button type="button" onClick={() => setServiceEditor({ ...service, image_urls: service.image_urls ?? [], availability_status: service.availability_status || 'available' })} className="rounded-lg border border-stone-200 px-3 py-2 text-xs font-bold">تعديل</button>
                              <button type="button" disabled={busy} onClick={() => void toggleServiceVisibility(service)} className="rounded-lg border border-stone-200 px-3 py-2 text-xs font-bold">{service.is_active ? 'إخفاء' : 'إظهار'}</button>
                              <select aria-label="حالة توفر الخدمة" disabled={busy || !service.is_active} value={service.availability_status || 'available'} onChange={(e) => void setServiceAvailability(service, e.target.value as ServiceRow['availability_status'])} className="rounded-lg border border-stone-200 bg-white px-2 py-2 text-xs font-bold">
                                <option value="available">متاح</option><option value="temporarily_unavailable">غير متاح مؤقتاً</option><option value="reserved">محجوز</option>
                              </select>
                              <button type="button" disabled={busy} onClick={() => void deleteService(service)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700"><Trash2 size={13} className="ml-1 inline" /> مسح</button>
                            </div>}
                          </div>
                        ))}
                        {services.every((item) => item.category_id !== cat.id) && <p className="py-3 text-xs text-stone-400">لا توجد خدمات في هذا القسم بعد.</p>}
                      </div>
                    </div>
                  ))}

                  {categories.length === 0 && (
                    <p className="py-10 text-center text-sm text-stone-500">
                      لا توجد أقسام لهذا البراند بعد. ابدأ بإضافة قسم جديد.
                    </p>
                  )}
                </div>
              </section>
            )}

            {activeTab === 'bookings' && (
              <section className={`${panelClass} overflow-hidden`}>
                <div className="border-b border-stone-100 p-5">
                  <h2 className="text-xl font-black">طلبات الحجز</h2>
                  <p className="mt-1 text-sm text-stone-500">
                    آخر 100 طلب للبراند المحدد.
                  </p>
                </div>

                {bookings.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-right text-sm">
                      <thead className="bg-stone-50 text-xs text-stone-500">
                        <tr>
                          <th className="p-4">العميل</th>
                          <th className="p-4">الهاتف</th>
                          <th className="p-4">المدينة</th>
                          <th className="p-4">الموعد</th>
                          <th className="p-4">الحالة</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-stone-100">
                        {bookings.map((b) => (
                          <tr key={b.id}>
                            <td className="p-4 font-bold">
                              {b.customer_name}
                            </td>

                            <td className="p-4" dir="ltr">
                              {b.phone}
                            </td>

                            <td className="p-4">{b.city || '—'}</td>

                            <td className="p-4">
                              {b.preferred_date} · {b.preferred_time}
                            </td>

                            <td className="p-4">
                              <select
                                className="rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs"
                                value={b.status}
                                disabled={!can('bookings.manage')}
                                onChange={(e) =>
                                  void updateBookingStatus(
                                    b.id,
                                    e.target.value
                                  )
                                }
                              >
                                <option value="pending">قيد المراجعة</option>
                                <option value="confirmed">مؤكد</option>
                                <option value="completed">مكتمل</option>
                                <option value="cancelled">ملغي</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="p-10 text-center text-sm text-stone-500">
                    لا توجد حجوزات لهذا البراند حتى الآن.
                  </p>
                )}
              </section>
            )}

            {activeTab === 'reports' && reportSummary && (
              <section className={`${panelClass} p-5 sm:p-6`}>
                <div className="mb-5">
                  <h2 className="text-xl font-black">تقارير البراند</h2>
                  <p className="mt-1 text-sm text-stone-500">ملخص إحصائي لا يعرض بيانات العملاء أو تفاصيل حجوزاتهم.</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    ['إجمالي الحجوزات', reportSummary.bookings_total ?? 0],
                    ['قيد المراجعة', reportSummary.bookings_pending ?? 0],
                    ['حجوزات مؤكدة', reportSummary.bookings_confirmed ?? 0],
                    ['حجوزات مكتملة', reportSummary.bookings_completed ?? 0],
                    ['حجوزات ملغاة', reportSummary.bookings_cancelled ?? 0],
                    ['الأقسام', reportSummary.categories_total ?? 0],
                    ['الخدمات', reportSummary.services_total ?? 0],
                  ].map(([label, value]) => (
                    <div key={String(label)} className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                      <p className="text-sm text-stone-500">{label}</p>
                      <p className="mt-2 text-2xl font-black">{Number(value).toLocaleString('ar-EG')}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {activeTab === 'identity' && selectedBrand && (
              <section className={`${panelClass} p-5 sm:p-7`}>
                <div className="mb-6">
                  <h2 className="text-xl font-black">
                    هوية وتصميم البراند
                  </h2>
                  <p className="mt-1 text-sm text-stone-500">
                    تعديل بيانات الاتصال والشعار والألوان الأساسية. التغييرات
                    تخص هذا البراند فقط.
                  </p>
                </div>

                <form
                  onSubmit={saveBrand}
                  className="grid gap-4 md:grid-cols-2"
                >
                  <label className="text-sm font-bold">
                    اسم البراند
                    <input
                      className={`${inputClass} mt-2`}
                      required
                      value={editForm.name}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          name: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="text-sm font-bold">
                    النشاط
                    <input
                      className={`${inputClass} mt-2`}
                      value={editForm.industry}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          industry: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="text-sm font-bold md:col-span-2">
                    وصف البراند
                    <textarea
                      className={`${inputClass} mt-2 min-h-24`}
                      value={editForm.description}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          description: e.target.value,
                        })
                      }
                    />
                  </label>
                  <div className="md:col-span-2 rounded-2xl border border-[#e7ded3] bg-[#faf7f2] p-4 sm:p-5">
                    <h3 className="font-black text-lg">محتوى وأجزاء صفحة البراند</h3>
                    <p className="mt-1 mb-4 text-xs text-stone-500">تحكم في النصوص والألوان والخلفيات التي تظهر في صفحة البراند.</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="text-sm font-bold">لون خلفية الواجهة العليا<input type="color" className="mt-2 h-12 w-full rounded-lg border p-1" value={editForm.hero_background} onChange={e=>setEditForm({...editForm,hero_background:e.target.value})}/></label>
                      <label className="text-sm font-bold">لون نصوص الواجهة العليا<input type="color" className="mt-2 h-12 w-full rounded-lg border p-1" value={editForm.hero_text_color} onChange={e=>setEditForm({...editForm,hero_text_color:e.target.value})}/></label>
                      <label className="text-sm font-bold">لون خلفية الصفحة<input type="color" className="mt-2 h-12 w-full rounded-lg border p-1" value={editForm.page_background} onChange={e=>setEditForm({...editForm,page_background:e.target.value})}/></label>
                      <label className="text-sm font-bold">لون كروت الأقسام<input type="color" className="mt-2 h-12 w-full rounded-lg border p-1" value={editForm.card_background} onChange={e=>setEditForm({...editForm,card_background:e.target.value})}/></label>
                      <label className="text-sm font-bold">عنوان قسم الخدمات<input className={inputClass+" mt-2"} value={editForm.section_title} onChange={e=>setEditForm({...editForm,section_title:e.target.value})}/></label>
                      <label className="text-sm font-bold">وصف قسم الخدمات<input className={inputClass+" mt-2"} value={editForm.section_description} onChange={e=>setEditForm({...editForm,section_description:e.target.value})}/></label>
                      <label className="text-sm font-bold">لون خلفية الفوتر<input type="color" className="mt-2 h-12 w-full rounded-lg border p-1" value={editForm.footer_background} onChange={e=>setEditForm({...editForm,footer_background:e.target.value})}/></label>
                      <label className="text-sm font-bold">الجملة الصغيرة أعلى العنوان
                        <input className={inputClass + ' mt-2'} value={editForm.hero_tagline} onChange={(e) => setEditForm({ ...editForm, hero_tagline: e.target.value })} placeholder="مثال: تجربة استثنائية تبدأ من هنا" />
                      </label>
                      <label className="text-sm font-bold">عنوان قسم من نحن
                        <input className={inputClass + ' mt-2'} value={editForm.about_title} onChange={(e) => setEditForm({ ...editForm, about_title: e.target.value })} placeholder="تعرف علينا" />
                      </label>
                      <label className="text-sm font-bold sm:col-span-2">تفاصيل من نحن
                        <textarea className={inputClass + ' mt-2 min-h-24'} value={editForm.about_text} onChange={(e) => setEditForm({ ...editForm, about_text: e.target.value })} placeholder="اكتب قصة البراند وما يميزه والخدمات التي يقدمها..." />
                      </label>
                      <label className="text-sm font-bold sm:col-span-2">رسالة أسفل الصفحة
                        <input className={inputClass + ' mt-2'} value={editForm.footer_note} onChange={(e) => setEditForm({ ...editForm, footer_note: e.target.value })} placeholder="رسالة ختامية أو ساعات العمل أو عنوان الفرع" />
                      </label>
                      <label className="flex items-center gap-2 rounded-xl bg-white p-3 text-sm font-bold"><input type="checkbox" checked={editForm.show_stats} onChange={(e) => setEditForm({ ...editForm, show_stats: e.target.checked })} /> إظهار إحصائيات البراند</label>
                      <label className="flex items-center gap-2 rounded-xl bg-white p-3 text-sm font-bold"><input type="checkbox" checked={editForm.show_categories} onChange={(e) => setEditForm({ ...editForm, show_categories: e.target.checked })} /> إظهار الأقسام والخدمات</label>
                    </div>
                  </div>

                  <label className="text-sm font-bold">
                    رقم الهاتف
                    <input
                      className={`${inputClass} mt-2`}
                      dir="ltr"
                      value={editForm.phone}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          phone: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="text-sm font-bold">
                    واتساب
                    <input
                      className={`${inputClass} mt-2`}
                      dir="ltr"
                      value={editForm.whatsapp}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          whatsapp: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="text-sm font-bold">
                    رابط الشعار
                    <input
                      className={`${inputClass} mt-2`}
                      dir="ltr"
                      placeholder="https://..."
                      value={editForm.logo_url}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          logo_url: e.target.value,
                        })
                      }
                    />
                  </label>                  <div className="rounded-xl border border-dashed border-stone-300 p-3">
                    <label className="text-sm font-bold">أو ارفع الشعار من جهازك
                      <input type="file" accept="image/*" className="mt-2 block w-full text-xs" disabled={busy} onChange={async (e) => {
                        const file = e.target.files?.[0]; if (!file) return;
                        setBusy(true); setError('');
                        try { const url = await uploadBrandImage(file, 'brand'); setEditForm((current) => ({ ...current, logo_url: url })); setMessage('تم رفع الشعار سحابياً. اضغط حفظ التعديلات لاعتماده على صفحة البراند.'); }
                        catch (err) { setError(err instanceof Error ? err.message : 'تعذر رفع الشعار.'); }
                        finally { setBusy(false); e.target.value = ''; }
                      }} />
                    </label>
                    {editForm.logo_url && <img src={editForm.logo_url} alt="معاينة شعار البراند" className="mt-3 h-20 w-20 rounded-xl border border-stone-200 bg-white object-contain" />}
                  </div>

                  <label className="text-sm font-bold">
                    رابط صورة الغلاف
                    <input
                      className={`${inputClass} mt-2`}
                      dir="ltr"
                      placeholder="https://..."
                      value={editForm.cover_url}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          cover_url: e.target.value,
                        })
                      }
                    />
                  </label>                  <div className="rounded-xl border border-dashed border-stone-300 p-3">
                    <label className="text-sm font-bold">أو ارفع صورة الغلاف من جهازك
                      <input type="file" accept="image/*" className="mt-2 block w-full text-xs" disabled={busy} onChange={async (e) => {
                        const file = e.target.files?.[0]; if (!file) return;
                        setBusy(true); setError('');
                        try { const url = await uploadBrandImage(file, 'brand'); setEditForm((current) => ({ ...current, cover_url: url })); setMessage('تم رفع صورة الغلاف سحابياً. اضغط حفظ التعديلات لاعتمادها على صفحة البراند.'); }
                        catch (err) { setError(err instanceof Error ? err.message : 'تعذر رفع صورة الغلاف.'); }
                        finally { setBusy(false); e.target.value = ''; }
                      }} />
                    </label>
                    {editForm.cover_url && <img src={editForm.cover_url} alt="معاينة غلاف البراند" className="mt-3 h-28 w-full rounded-xl border border-stone-200 object-cover" />}
                  </div>

                  <label className="text-sm font-bold">
                    Facebook
                    <input
                      className={`${inputClass} mt-2`}
                      dir="ltr"
                      value={editForm.facebook}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          facebook: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="text-sm font-bold">
                    Instagram
                    <input
                      className={`${inputClass} mt-2`}
                      dir="ltr"
                      value={editForm.instagram}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          instagram: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="text-sm font-bold">
                    TikTok
                    <input
                      className={`${inputClass} mt-2`}
                      dir="ltr"
                      value={editForm.tiktok}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          tiktok: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="text-sm font-bold">
                    اللون الرئيسي
                    <div className="mt-2 flex items-center gap-3">
                      <input
                        type="color"
                        className="h-11 w-14 rounded-lg border border-stone-200 bg-white p-1"
                        value={editForm.primary}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            primary: e.target.value,
                          })
                        }
                      />
                      <input
                        className={inputClass}
                        dir="ltr"
                        value={editForm.primary}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            primary: e.target.value,
                          })
                        }
                      />
                    </div>
                  </label>

                  <label className="text-sm font-bold">
                    اللون المميز
                    <div className="mt-2 flex items-center gap-3">
                      <input
                        type="color"
                        className="h-11 w-14 rounded-lg border border-stone-200 bg-white p-1"
                        value={editForm.secondary}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            secondary: e.target.value,
                          })
                        }
                      />
                      <input
                        className={inputClass}
                        dir="ltr"
                        value={editForm.secondary}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            secondary: e.target.value,
                          })
                        }
                      />
                    </div>
                  </label>

                  <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-2">
                    <div className="flex items-center gap-2 text-xs text-stone-500">
                      <span
                        className="h-5 w-5 rounded-full"
                        style={{ background: editForm.primary }}
                      />
                      <span
                        className="h-5 w-5 rounded-full"
                        style={{ background: editForm.secondary }}
                      />
                      معاينة ألوان الهوية
                    </div>

                    <button
                      disabled={busy}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#241820] px-5 py-3 text-sm font-bold text-amber-200 disabled:opacity-50"
                    >
                      <Save size={16} />
                      حفظ التعديلات
                    </button>
                  </div>
                </form>
              </section>
            )}

            {activeTab === 'users' && (
              <UserManagementPanel brands={brands} isPlatformAdmin={isPlatformAdmin} />
            )}

            {activeTab === 'approvals' && isPlatformAdmin && (
              <section className={`${panelClass} p-5 sm:p-6`}>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-black">
                      طلبات تعديل البراندات
                    </h2>
                    <p className="mt-1 text-sm text-stone-500">
                      لا يتم تنفيذ أي تعديل إلا بعد موافقتك.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void loadChangeRequests()}
                    className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-bold hover:bg-stone-50"
                  >
                    <RefreshCw size={15} className="mr-2 inline" />
                    تحديث الطلبات
                  </button>
                </div>

                {changeRequests.length === 0 ? (
                  <div className="rounded-xl bg-stone-50 p-10 text-center">
                    <ShieldCheck
                      size={32}
                      className="mx-auto mb-3 text-stone-400"
                    />
                    <p className="font-bold">لا توجد طلبات حتى الآن</p>
                    <p className="mt-1 text-sm text-stone-500">
                      ستظهر هنا طلبات التعديل التي يرسلها أصحاب البراندات.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {changeRequests.map((request) => {
                      const brand = brands.find(
                        (item) => item.id === request.brand_id
                      );

                      return (
                        <article
                          key={request.id}
                          className="rounded-2xl border border-stone-200 p-4 sm:p-5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <h3 className="font-black">
                                {brand?.name ?? 'براند غير معروف'}
                              </h3>

                              <p className="mt-1 text-xs text-stone-500">
                                {request.target_table} · {request.action}
                              </p>
                            </div>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                request.status === 'pending'
                                  ? 'bg-amber-100 text-amber-800'
                                  : request.status === 'approved'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {request.status === 'pending'
                                ? 'بانتظار الموافقة'
                                : request.status === 'approved'
                                  ? 'تمت الموافقة'
                                  : 'مرفوض'}
                            </span>
                          </div>

                          <p className="mt-3 text-xs text-stone-500">
                            تاريخ الطلب:{' '}
                            {new Date(
                              request.requested_at
                            ).toLocaleString('ar-EG')}
                          </p>

                          <div className="mt-4 rounded-xl bg-stone-50 p-3">
                            <p className="mb-2 text-sm font-bold">
                              البيانات المقترحة:
                            </p>

                            <pre
                              className="max-h-64 overflow-auto whitespace-pre-wrap break-words text-xs leading-6 text-stone-700"
                              dir="auto"
                            >
                              {JSON.stringify(request.payload, null, 2)}
                            </pre>
                          </div>

                          {request.admin_note && (
                            <p className="mt-3 text-sm text-stone-600">
                              ملاحظات الإدارة: {request.admin_note}
                            </p>
                          )}

                          {request.status === 'pending' && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void reviewChangeRequest(
                                    request.id,
                                    'approve'
                                  )
                                }
                                className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50"
                              >
                                <Check size={15} className="mr-1 inline" />
                                موافقة وتنفيذ
                              </button>

                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void reviewChangeRequest(
                                    request.id,
                                    'reject'
                                  )
                                }
                                className="rounded-xl bg-red-700 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50"
                              >
                                <X size={15} className="mr-1 inline" />
                                رفض الطلب
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>

      {showBrandForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <form
            onSubmit={createBrand}
            className="my-8 w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black">إضافة براند جديد</h2>
                <p className="mt-1 text-sm text-stone-500">
                  سيتم إنشاء مساحة مستقلة له داخل المنصة.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowBrandForm(false)}
                className="rounded-xl border border-stone-200 p-2"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold">
                اسم البراند *
                <input
                  required
                  className={`${inputClass} mt-2`}
                  value={brandForm.name}
                  onChange={(e) =>
                    setBrandForm({
                      ...brandForm,
                      name: e.target.value,
                      slug:
                        brandForm.slug ||
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-'),
                    })
                  }
                />
              </label>

              <label className="text-sm font-bold">
                الرابط المختصر (slug) *
                <input
                  required
                  className={`${inputClass} mt-2`}
                  dir="ltr"
                  placeholder="brand-name"
                  value={brandForm.slug}
                  onChange={(e) =>
                    setBrandForm({
                      ...brandForm,
                      slug: e.target.value,
                    })
                  }
                />
              </label>

              <label className="text-sm font-bold">
                النشاط
                <input
                  className={`${inputClass} mt-2`}
                  value={brandForm.industry}
                  onChange={(e) =>
                    setBrandForm({
                      ...brandForm,
                      industry: e.target.value,
                    })
                  }
                />
              </label>

              <label className="text-sm font-bold">
                الهاتف
                <input
                  className={`${inputClass} mt-2`}
                  dir="ltr"
                  value={brandForm.phone}
                  onChange={(e) =>
                    setBrandForm({
                      ...brandForm,
                      phone: e.target.value,
                    })
                  }
                />
              </label>

              <label className="text-sm font-bold">
                واتساب
                <input
                  className={`${inputClass} mt-2`}
                  dir="ltr"
                  value={brandForm.whatsapp}
                  onChange={(e) =>
                    setBrandForm({
                      ...brandForm,
                      whatsapp: e.target.value,
                    })
                  }
                />
              </label>

              <label className="text-sm font-bold">
                رابط الشعار
                <input
                  className={`${inputClass} mt-2`}
                  dir="ltr"
                  value={brandForm.logo_url}
                  onChange={(e) =>
                    setBrandForm({
                      ...brandForm,
                      logo_url: e.target.value,
                    })
                  }
                />
              </label>

              <label className="text-sm font-bold">
                Facebook
                <input
                  className={`${inputClass} mt-2`}
                  dir="ltr"
                  value={brandForm.facebook}
                  onChange={(e) =>
                    setBrandForm({
                      ...brandForm,
                      facebook: e.target.value,
                    })
                  }
                />
              </label>

              <label className="text-sm font-bold">
                Instagram
                <input
                  className={`${inputClass} mt-2`}
                  dir="ltr"
                  value={brandForm.instagram}
                  onChange={(e) =>
                    setBrandForm({
                      ...brandForm,
                      instagram: e.target.value,
                    })
                  }
                />
              </label>

              <label className="text-sm font-bold">
                TikTok
                <input
                  className={`${inputClass} mt-2`}
                  dir="ltr"
                  value={brandForm.tiktok}
                  onChange={(e) =>
                    setBrandForm({
                      ...brandForm,
                      tiktok: e.target.value,
                    })
                  }
                />
              </label>

              <label className="text-sm font-bold sm:col-span-2">
                الوصف
                <textarea
                  className={`${inputClass} mt-2 min-h-20`}
                  value={brandForm.description}
                  onChange={(e) =>
                    setBrandForm({
                      ...brandForm,
                      description: e.target.value,
                    })
                  }
                />
              </label>

              <label className="text-sm font-bold">
                اللون الرئيسي
                <input
                  type="color"
                  className={`${inputClass} mt-2 h-12 p-1`}
                  value={brandForm.primary}
                  onChange={(e) =>
                    setBrandForm({
                      ...brandForm,
                      primary: e.target.value,
                    })
                  }
                />
              </label>

              <label className="text-sm font-bold">
                اللون المميز
                <input
                  type="color"
                  className={`${inputClass} mt-2 h-12 p-1`}
                  value={brandForm.secondary}
                  onChange={(e) =>
                    setBrandForm({
                      ...brandForm,
                      secondary: e.target.value,
                    })
                  }
                />
              </label>
            </div>

            <div className="mt-7 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBrandForm(false)}
                className="rounded-xl border border-stone-200 px-5 py-3 text-sm font-bold"
              >
                إلغاء
              </button>

              <button
                disabled={busy}
                className="rounded-xl bg-[#241820] px-5 py-3 text-sm font-bold text-amber-200 disabled:opacity-50"
              >
                إنشاء البراند
              </button>
            </div>
          </form>
        </div>
      )}

      {categoryEditor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-6 w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-black">تعديل القسم</h2><button type="button" onClick={() => setCategoryEditor(null)}><X /></button></div>
            <div className="grid gap-3">
              <input className={inputClass} placeholder="اسم القسم" value={categoryEditor.name_ar} onChange={(e) => setCategoryEditor({ ...categoryEditor, name_ar: e.target.value })} />
              <input className={inputClass} dir="ltr" placeholder="الرابط المختصر" value={categoryEditor.slug} onChange={(e) => setCategoryEditor({ ...categoryEditor, slug: e.target.value })} />
              <input className={inputClass} placeholder="عبارة تعريفية" value={categoryEditor.tagline_ar} onChange={(e) => setCategoryEditor({ ...categoryEditor, tagline_ar: e.target.value })} />
              <textarea className={`${inputClass} min-h-24`} placeholder="وصف القسم الذي يظهر أسفل العنوان" value={categoryEditor.description_ar} onChange={(e) => setCategoryEditor({ ...categoryEditor, description_ar: e.target.value })} />
              <div className="rounded-2xl border border-[#e7ded3] bg-[#faf7f1] p-4">
                <h3 className="mb-3 font-black text-[#5b1727]">التحكم في واجهة القسم النبيتي</h3>
                <label className="block text-sm font-bold">صورة واجهة القسم
                  <input className="mt-2 block w-full text-sm" type="file" accept="image/*" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; setBusy(true); try { const url = await uploadBrandImage(file, 'categories'); setCategoryEditor((current) => current ? { ...current, image_url: url } : current); } catch (err) { setError(err instanceof Error ? err.message : 'تعذر رفع الصورة.'); } finally { setBusy(false); } }} />
                </label>
                {categoryEditor.image_url && <div className="mt-3 flex items-center gap-3"><img src={categoryEditor.image_url} alt="معاينة واجهة القسم" className="h-24 w-24 rounded-xl object-cover" /><button type="button" className="text-xs font-bold text-red-700" onClick={() => setCategoryEditor({ ...categoryEditor, image_url: null })}>إزالة الصورة</button></div>}
                <label className="mt-4 block text-sm font-bold">الأيقونة
                  <select className={`${inputClass} mt-2`} value={categoryEditor.icon || 'sparkles'} onChange={(e) => setCategoryEditor({ ...categoryEditor, icon: e.target.value })}>
                    {['sparkles','scissors','store','heart','camera','car','crown','flower-2','bath','gem','package','star'].map((icon) => <option key={icon} value={icon}>{icon}</option>)}
                  </select>
                </label>
                <label className="mt-4 block text-sm font-bold">لون وخلفية واجهة القسم
                  <select className={`${inputClass} mt-2`} value={categoryEditor.gradient || 'from-[#7a1f2b] to-[#2b070d]'} onChange={(e) => setCategoryEditor({ ...categoryEditor, gradient: e.target.value })}>
                    <option value="from-[#7a1f2b] to-[#2b070d]">نبيتي ملكي</option>
                    <option value="from-[#4b1020] to-[#16070d]">نبيتي داكن</option>
                    <option value="from-[#8b2638] to-[#3b0b16]">نبيتي فاتح</option>
                    <option value="from-[#252126] to-[#090809]">أسود فخم</option>
                    <option value="from-[#6b4a22] to-[#24170c]">ذهبي وبرونزي</option>
                    <option value="from-[#263b36] to-[#0d1916]">أخضر ملكي</option>
                    <option value="from-[#25344b] to-[#0b1424]">أزرق ليلي</option>
                  </select>
                </label>
                <p className="mt-2 text-xs leading-6 text-[#786b67]">الصورة والاسم والعبارة والوصف والأيقونة والخلفية يتم حفظها لهذا القسم فقط.</p>
              </div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={categoryEditor.is_active} onChange={(e) => setCategoryEditor({ ...categoryEditor, is_active: e.target.checked })} /> القسم ظاهر على الموقع</label>
              <label className="text-sm">ترتيب القسم<input type="number" className={`${inputClass} mt-1`} value={categoryEditor.sort_order} onChange={(e) => setCategoryEditor({ ...categoryEditor, sort_order: Number(e.target.value) })} /></label>
            </div>
            <div className="mt-5 flex gap-2"><button type="button" disabled={busy} onClick={() => void saveCategoryEditor()} className="flex-1 rounded-xl bg-[#241820] px-4 py-3 font-bold text-amber-200 disabled:opacity-50">{busy ? 'جارٍ الحفظ…' : 'حفظ التعديلات'}</button><button type="button" onClick={() => setCategoryEditor(null)} className="rounded-xl border px-4 py-3">إلغاء</button></div>
          </div>
        </div>
      )}

      {serviceEditor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-6 w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-black">تعديل الخدمة أو المنتج</h2><button type="button" onClick={() => setServiceEditor(null)}><X /></button></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <select className={inputClass} value={serviceEditor.category_id} onChange={(e) => setServiceEditor({ ...serviceEditor, category_id: e.target.value })}>{categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name_ar}</option>)}</select>
              <input className={inputClass} placeholder="اسم الخدمة" value={serviceEditor.name_ar} onChange={(e) => setServiceEditor({ ...serviceEditor, name_ar: e.target.value })} />
              <textarea className={`${inputClass} min-h-20 sm:col-span-2`} placeholder="وصف الخدمة" value={serviceEditor.description_ar} onChange={(e) => setServiceEditor({ ...serviceEditor, description_ar: e.target.value })} />
              <label className="text-sm">السعر الأساسي<input type="number" min="0" step="0.01" className={`${inputClass} mt-1`} value={serviceEditor.price_from} onChange={(e) => setServiceEditor({ ...serviceEditor, price_from: Number(e.target.value) })} /></label>
              <label className="text-sm">السعر قبل الخصم<input type="number" min="0" step="0.01" className={`${inputClass} mt-1`} value={serviceEditor.price_before ?? ''} onChange={(e) => setServiceEditor({ ...serviceEditor, price_before: e.target.value === '' ? null : Number(e.target.value) })} /></label>
              <label className="text-sm">السعر بعد الخصم<input type="number" min="0" step="0.01" className={`${inputClass} mt-1`} value={serviceEditor.sale_price ?? ''} onChange={(e) => setServiceEditor({ ...serviceEditor, sale_price: e.target.value === '' ? null : Number(e.target.value) })} /></label>
              <label className="text-sm">المدة بالدقائق<input type="number" min="0" className={`${inputClass} mt-1`} value={serviceEditor.duration_minutes ?? ''} onChange={(e) => setServiceEditor({ ...serviceEditor, duration_minutes: e.target.value === '' ? null : Number(e.target.value) })} /></label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={serviceEditor.is_package} onChange={(e) => setServiceEditor({ ...serviceEditor, is_package: e.target.checked })} /> باقة</label>
              <label className="text-sm font-bold">حالة الخدمة على الموقع
                <select className={inputClass} value={serviceEditor.availability_status || 'available'} onChange={(e) => setServiceEditor({ ...serviceEditor, availability_status: e.target.value as ServiceRow['availability_status'] })}>
                  <option value="available">متاح للحجز</option><option value="temporarily_unavailable">غير متاح مؤقتاً (يظهر للعميل بدون إمكانية الضغط)</option><option value="reserved">محجوز (يظهر للعميل بدون إمكانية الضغط)</option>
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={serviceEditor.is_active} onChange={(e) => setServiceEditor({ ...serviceEditor, is_active: e.target.checked })} /> الخدمة ظاهرة على الموقع</label>
              <label className="text-sm sm:col-span-2">إضافة صور للخدمة (يمكن اختيار أكثر من صورة)<input className="mt-2 block w-full text-sm" type="file" accept="image/*" multiple onChange={async (e) => { const files = Array.from(e.target.files ?? []); if (!files.length) return; setBusy(true); try { const urls: string[] = []; for (const file of files) urls.push(await uploadBrandImage(file, 'services')); setServiceEditor((current) => current ? { ...current, image_urls: [...(current.image_urls ?? []), ...urls] } : current); } catch (err) { setError(err instanceof Error ? err.message : 'تعذر رفع الصور.'); } finally { setBusy(false); e.target.value = ''; } }} /></label>
              {serviceEditor.image_urls?.length > 0 && <div className="flex flex-wrap gap-2 sm:col-span-2">{serviceEditor.image_urls.map((url, index) => <div key={url} className="relative"><img src={url} alt={`صورة ${index + 1}`} className="h-20 w-20 rounded-lg object-cover" /><button type="button" onClick={() => setServiceEditor({ ...serviceEditor, image_urls: serviceEditor.image_urls.filter((item) => item !== url) })} className="absolute -left-1 -top-1 rounded-full bg-red-600 p-1 text-white" aria-label="حذف الصورة"><X size={12} /></button></div>)}</div>}
            </div>
            <div className="mt-5 flex gap-2"><button type="button" disabled={busy} onClick={() => void saveServiceEditor()} className="flex-1 rounded-xl bg-[#241820] px-4 py-3 font-bold text-amber-200 disabled:opacity-50">{busy ? 'جارٍ الحفظ أو رفع الصور…' : 'حفظ التعديلات'}</button><button type="button" onClick={() => setServiceEditor(null)} className="rounded-xl border px-4 py-3">إلغاء</button></div>
          </div>
        </div>
      )}

      {showCategoryForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={addCategory}
            className="w-full max-w-lg rounded-3xl bg-white p-6"
          >
            <div className="mb-5 flex justify-between">
              <h2 className="text-xl font-black">إضافة قسم</h2>
              <button
                type="button"
                onClick={() => setShowCategoryForm(false)}
              >
                <X />
              </button>
            </div>

            <div className="space-y-3">
              <input
                required
                className={inputClass}
                placeholder="اسم القسم"
                value={categoryForm.name_ar}
                onChange={(e) =>
                  setCategoryForm({
                    ...categoryForm,
                    name_ar: e.target.value,
                  })
                }
              />

              <input
                required
                className={inputClass}
                placeholder="رابط القسم بالإنجليزية مثل hair-care"
                dir="ltr"
                value={categoryForm.slug}
                onChange={(e) =>
                  setCategoryForm({
                    ...categoryForm,
                    slug: e.target.value,
                  })
                }
              />

              <input
                className={inputClass}
                placeholder="عبارة تعريفية قصيرة"
                value={categoryForm.tagline_ar}
                onChange={(e) =>
                  setCategoryForm({
                    ...categoryForm,
                    tagline_ar: e.target.value,
                  })
                }
              />

              <textarea
                className={`${inputClass} min-h-24`}
                placeholder="وصف القسم"
                value={categoryForm.description_ar}
                onChange={(e) =>
                  setCategoryForm({
                    ...categoryForm,
                    description_ar: e.target.value,
                  })
                }
              />
            </div>

            <button
              disabled={busy}
              className="mt-5 w-full rounded-xl bg-[#241820] px-5 py-3 font-bold text-amber-200"
            >
              حفظ القسم
            </button>
          </form>
        </div>
      )}

      {showServiceForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={addService}
            className="w-full max-w-lg rounded-3xl bg-white p-6"
          >
            <div className="mb-5 flex justify-between">
              <h2 className="text-xl font-black">
                إضافة خدمة أو منتج
              </h2>

              <button
                type="button"
                onClick={() => setShowServiceForm(false)}
              >
                <X />
              </button>
            </div>

            <div className="space-y-3">
              <select
                required
                className={inputClass}
                value={serviceForm.category_id}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    category_id: e.target.value,
                  })
                }
              >
                <option value="">اختر القسم</option>

                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name_ar}
                  </option>
                ))}
              </select>

              <input
                required
                className={inputClass}
                placeholder="اسم الخدمة أو المنتج"
                value={serviceForm.name_ar}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    name_ar: e.target.value,
                  })
                }
              />

              <textarea
                className={`${inputClass} min-h-20`}
                placeholder="وصف الخدمة"
                value={serviceForm.description_ar}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    description_ar: e.target.value,
                  })
                }
              />
              <div className="rounded-xl border border-dashed border-stone-300 p-3"><label className="text-sm font-bold">صور الخدمة (اختياري - يمكن اختيار أكثر من صورة)<input type="file" accept="image/*" multiple className="mt-2 block w-full text-xs" disabled={busy} onChange={async (e) => { const files=Array.from(e.target.files ?? []); if(!files.length)return; setBusy(true); setError(""); try { const urls:string[]=[]; for(const file of files) urls.push(await uploadBrandImage(file,"services")); setServiceForm(current=>({...current,image_urls:[...current.image_urls,...urls]})); } catch(err){setError(err instanceof Error?err.message:"تعذر رفع الصور.");} finally{setBusy(false);e.target.value="";} }} /></label>{serviceForm.image_urls.length>0 && <div className="mt-3 flex flex-wrap gap-2">{serviceForm.image_urls.map((url,index)=><div key={url} className="relative"><img src={url} alt="" className="h-16 w-16 rounded-lg object-cover"/><button type="button" onClick={()=>setServiceForm(current=>({...current,image_urls:current.image_urls.filter((_,i)=>i!==index)}))} className="absolute -right-2 -top-2 rounded-full bg-red-600 px-1.5 text-white">×</button></div>)}</div>}</div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  min="0"
                  type="number"
                  step="0.01"
                  className={inputClass}
                  placeholder="السعر بالجنيه"
                  value={serviceForm.price_from}
                  onChange={(e) =>
                    setServiceForm({
                      ...serviceForm,
                      price_from: e.target.value,
                    })
                  }
                />

                <input
                  min="0"
                  type="number"
                  className={inputClass}
                  placeholder="المدة بالدقائق"
                  value={serviceForm.duration_minutes}
                  onChange={(e) =>
                    setServiceForm({
                      ...serviceForm,
                      duration_minutes: e.target.value,
                    })
                  }
                />
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={serviceForm.is_package}
                  onChange={(e) =>
                    setServiceForm({
                      ...serviceForm,
                      is_package: e.target.checked,
                    })
                  }
                />
                هذه الخدمة باقة
              </label>
            </div>

            <button
              disabled={busy}
              className="mt-5 w-full rounded-xl bg-[#241820] px-5 py-3 font-bold text-amber-200"
            >
              حفظ الخدمة
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
