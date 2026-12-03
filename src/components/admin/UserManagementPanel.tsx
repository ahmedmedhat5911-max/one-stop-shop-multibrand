import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Building2, Mail, RefreshCw, ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Brand } from '@/lib/types';

type PermissionKey = 'brand.view' | 'brand.settings' | 'catalog.view' | 'catalog.manage' | 'bookings.view' | 'bookings.manage' | 'reports.view' | 'team.manage';
type Member = {
  id: string; user_id: string; email: string; role: 'owner' | 'admin' | 'editor' | 'viewer';
  permissions: Record<PermissionKey, boolean>; is_active: boolean; email_confirmed: boolean;
  brand_access_count?: number; total_permission_count?: number; current_brand_permission_count?: number;
};
const permissionLabels: { key: PermissionKey; label: string }[] = [
  { key: 'brand.view', label: 'مشاهدة بيانات البراند' },
  { key: 'brand.settings', label: 'تعديل بيانات وهوية البراند' },
  { key: 'catalog.view', label: 'مشاهدة الأقسام والخدمات' },
  { key: 'catalog.manage', label: 'إضافة وتعديل وإخفاء الأقسام والخدمات' },
  { key: 'bookings.view', label: 'مشاهدة الحجوزات' },
  { key: 'bookings.manage', label: 'تأكيد وتعديل الحجوزات' },
  { key: 'reports.view', label: 'مشاهدة التقارير' },
  { key: 'team.manage', label: 'إدارة فريق البراند' },
];
const emptyPermissions = () => Object.fromEntries(permissionLabels.map(({ key }) => [key, false])) as Record<PermissionKey, boolean>;
const inputClass = 'w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100';

export default function UserManagementPanel({ brands, isPlatformAdmin = false }: { brands: Brand[]; isPlatformAdmin?: boolean }) {
  const [brandId, setBrandId] = useState(brands[0]?.id ?? '');
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [brandEditorMember, setBrandEditorMember] = useState<Member | null>(null);
  const [memberBrandIds, setMemberBrandIds] = useState<string[]>([]);
  const [loadingMemberBrands, setLoadingMemberBrands] = useState(false);
  const [brandEditorError, setBrandEditorError] = useState('');
  const [form, setForm] = useState({ full_name: '', email: '', role: 'viewer' as Member['role'], permissions: emptyPermissions() });

  const call = async (payload: Record<string, unknown>) => {
    // Make sure the Edge Function receives a current access token, even when
    // the installed PWA has been open for a long time.
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;

    let accessToken = sessionData.session?.access_token;
    const expiresAt = sessionData.session?.expires_at ?? 0;

    if (!accessToken) {
      throw new Error('جلسة الدخول غير موجودة. سجّل الخروج ثم ادخل مرة أخرى.');
    }

    if (expiresAt > 0 && expiresAt * 1000 <= Date.now() + 60_000) {
      const { data: refreshed, error: refreshError } = await supabase.auth.refreshSession();
      if (refreshError || !refreshed.session?.access_token) {
        throw new Error('انتهت جلسة الدخول وتعذر تجديدها. سجّل الخروج ثم ادخل مرة أخرى.');
      }
      accessToken = refreshed.session.access_token;
    }

    const { data, error: invokeError } = await supabase.functions.invoke('manage-brand-users', {
      body: payload,
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (invokeError) {
      // Supabase wraps non-2xx Edge Function responses. Read the JSON body
      // so the admin sees the actual Arabic error returned by the function.
      const response = (invokeError as { context?: Response }).context;
      if (response) {
        const responseBody = await response.clone().json().catch(() => null) as { error?: string; message?: string } | null;
        if (responseBody?.error || responseBody?.message) {
          throw new Error(responseBody.error || responseBody.message);
        }
      }
      throw invokeError;
    }
    if (data?.error) throw new Error(data.error);
    return data;
  };

  const load = useCallback(async () => {
    if (!brandId) { setMembers([]); return; }
    setLoading(true); setError('');
    try {
      const data = await call({ action: 'list', brand_id: brandId });
      setMembers((data.users ?? []) as Member[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحميل المستخدمين.');
    } finally { setLoading(false); }
  }, [brandId]);

  useEffect(() => { void load(); }, [load]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      const data = await call({
        action: editing ? 'update' : 'invite',
        brand_id: brandId,
        ...(editing ? { user_id: editing.user_id, is_active: editing.is_active } : { email: form.email, full_name: form.full_name }),
        role: form.role,
        permissions: form.permissions,
      });
      setMessage(editing ? 'تم تحديث صلاحيات المستخدم.' : data.invitation_sent ? 'تم إنشاء الحساب وإرسال رسالة الدعوة إلى البريد.' : 'المستخدم موجود بالفعل، وتم ربطه بالبراند وتحديث صلاحياته.');
      setShowForm(false); setEditing(null);
      setForm({ full_name: '', email: '', role: 'viewer', permissions: emptyPermissions() });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ المستخدم.');
    } finally { setBusy(false); }
  };

  const editMember = (member: Member) => {
    setEditing(member);
    setForm({ full_name: '', email: member.email, role: member.role, permissions: { ...emptyPermissions(), ...(member.permissions ?? {}) } });
    setShowForm(true);
  };

  const toggleActive = async (member: Member) => {
    setBusy(true); setError(''); setMessage('');
    try {
      await call({ action: 'update', brand_id: brandId, user_id: member.user_id, role: member.role, permissions: member.permissions, is_active: !member.is_active });
      setMessage(member.is_active ? 'تم إيقاف وصول المستخدم لهذا البراند.' : 'تم إعادة تفعيل وصول المستخدم.');
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'تعذر تغيير حالة المستخدم.'); }
    finally { setBusy(false); }
  };

  const resend = async (member: Member) => {
    setBusy(true); setError(''); setMessage('');
    try {
      const data = await call({ action: 'resend', brand_id: brandId, email: member.email });
      setMessage(data.method === 'magic_link' ? 'تم إرسال رابط دخول جديد إلى البريد الإلكتروني.' : 'تم إرسال دعوة تأكيد جديدة إلى البريد الإلكتروني.');
    } catch (err) { setError(err instanceof Error ? err.message : 'تعذرت إعادة إرسال الدعوة.'); }
    finally { setBusy(false); }
  };

  const removeMember = async (member: Member) => {
    if (!window.confirm(`هل تريد إزالة ${member.email} من هذا البراند فقط؟ سيظل حسابه موجودًا ويمكنه استخدام براندات أخرى لديه صلاحية عليها.`)) return;
    setBusy(true); setError(''); setMessage('');
    try {
      await call({ action: 'remove', brand_id: brandId, user_id: member.user_id });
      setMessage('تمت إزالة المستخدم من هذا البراند فقط.');
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'تعذرت إزالة المستخدم.'); }
    finally { setBusy(false); }
  };

  const openBrandAccess = async (member: Member) => {
    setBrandEditorMember(member);
    setMemberBrandIds([]);
    setLoadingMemberBrands(true);
    setBrandEditorError('');
    setError('');
    try {
      const data = await call({ action: 'list_user_brands', user_id: member.user_id });
      setMemberBrandIds((data.memberships ?? []).map((item: { brand_id: string }) => item.brand_id));
    } catch (err) {
      setBrandEditorError(err instanceof Error ? err.message : 'تعذر تحميل براندات المستخدم.');
    } finally { setLoadingMemberBrands(false); }
  };

  const saveBrandAccess = async () => {
    if (!brandEditorMember) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const data = await call({
        action: 'sync_user_brands',
        user_id: brandEditorMember.user_id,
        brand_ids: memberBrandIds,
        role: brandEditorMember.role,
        permissions: brandEditorMember.permissions,
      });
      setMessage(`تم تحديث براندات المستخدم. أصبح لديه وصول إلى ${data.assigned_count} براند.`);
      setBrandEditorMember(null);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'تعذر حفظ براندات المستخدم.'); }
    finally { setBusy(false); }
  };

  return <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-xl font-black">إدارة المستخدمين والصلاحيات</h2><p className="mt-1 text-sm text-stone-500">أنشئ حسابات العملاء واربط كل حساب بالبراند وحدد ما يستطيع الوصول إليه.</p></div>
      <button type="button" onClick={() => { setEditing(null); setForm({ full_name: '', email: '', role: 'viewer', permissions: emptyPermissions() }); setShowForm(true); }} disabled={!brandId} className="inline-flex items-center gap-2 rounded-xl bg-[#241820] px-4 py-2.5 text-sm font-bold text-amber-200 disabled:opacity-40"><UserPlus size={16}/> إضافة مستخدم</button>
    </div>
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <label className="text-sm font-bold">البراند<select className={inputClass+' mt-1 min-w-56'} value={brandId} onChange={e=>setBrandId(e.target.value)}>{brands.map(brand=><option key={brand.id} value={brand.id}>{brand.name}</option>)}</select></label>
      <button type="button" onClick={()=>void load()} className="mt-5 rounded-xl border border-stone-200 p-3" title="تحديث"><RefreshCw size={16}/></button>
      <span className="mt-5 text-sm text-stone-500">{members.length} مستخدم</span>
    </div>
    {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {message && <p className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
    {loading ? <div className="p-10 text-center text-stone-500"><RefreshCw className="mx-auto mb-2 animate-spin"/>جارٍ تحميل المستخدمين…</div> : members.length === 0 ? <div className="rounded-xl bg-stone-50 p-10 text-center"><Users className="mx-auto mb-3 text-stone-400"/><p className="font-bold">لا يوجد مستخدمون لهذا البراند</p><p className="mt-1 text-sm text-stone-500">ابدأ بإضافة أول مستخدم وإرسال دعوته إلى البريد الإلكتروني.</p></div> : <div className="space-y-3">{members.map(member=><article key={member.user_id} className="flex flex-col gap-3 rounded-xl border border-stone-200 p-4 sm:flex-row sm:items-center"><div className="flex min-w-0 flex-1 items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-700"><Mail size={18}/></div><div className="min-w-0"><p className="truncate font-bold" dir="ltr">{member.email}</p><p className="mt-1 text-xs text-stone-500">{({owner:'مالك',admin:'مدير',editor:'محرر',viewer:'مشاهد'})[member.role]} · {member.email_confirmed ? 'البريد مؤكد' : 'بانتظار تأكيد البريد'}</p><p className="mt-1 text-xs font-semibold text-amber-800">متحكم في {member.brand_access_count ?? 1} براند · إجمالي {member.total_permission_count ?? Object.values(member.permissions ?? {}).filter(Boolean).length} صلاحية عبر البراندات · {member.current_brand_permission_count ?? Object.values(member.permissions ?? {}).filter(Boolean).length}/{permissionLabels.length} في البراند الحالي</p></div></div><span className={'rounded-full px-3 py-1 text-xs font-bold '+(member.is_active?'bg-emerald-50 text-emerald-700':'bg-red-50 text-red-700')}>{member.is_active?'نشط':'موقوف'}</span><div className="flex flex-wrap gap-2">{isPlatformAdmin && <button type="button" onClick={()=>void openBrandAccess(member)} disabled={busy} className="inline-flex items-center gap-1 rounded-lg border border-amber-300 px-3 py-2 text-xs font-bold text-amber-900"><Building2 size={14}/> تحديد البراندات</button>}{(isPlatformAdmin || !['owner','admin'].includes(member.role)) && <><button type="button" onClick={()=>editMember(member)} className="rounded-lg border px-3 py-2 text-xs font-bold">الصلاحيات</button><button type="button" onClick={()=>void resend(member)} disabled={busy} className="rounded-lg border px-3 py-2 text-xs font-bold">إعادة إرسال رابط التفعيل / تعيين كلمة المرور</button><button type="button" onClick={()=>void toggleActive(member)} disabled={busy} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700">{member.is_active?'إيقاف الوصول':'إعادة التفعيل'}</button><button type="button" onClick={()=>void removeMember(member)} disabled={busy} className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-3 py-2 text-xs font-bold text-red-800"><Trash2 size={14}/> إزالة من البراند</button></>}</div></article>)}</div>}
    {brandEditorMember && <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/60 p-4"><section className="my-6 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"><div className="mb-4 flex items-center justify-between"><div><h3 className="text-xl font-black">تحديد البراندات المسموح بها</h3><p className="mt-1 text-sm text-stone-500" dir="ltr">{brandEditorMember.email}</p></div><button type="button" onClick={()=>setBrandEditorMember(null)} className="rounded-lg border p-2">×</button></div><div className="mb-4 rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-900">محدد حاليًا: {memberBrandIds.length} من {brands.length} براند</div>{brandEditorError && <p className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{brandEditorError}</p>}{loadingMemberBrands ? <div className="p-8 text-center text-stone-500"><RefreshCw className="mx-auto mb-2 animate-spin"/>جارٍ تحميل البراندات…</div> : <div className="max-h-[48vh] space-y-2 overflow-y-auto">{brands.map(brand=><label key={brand.id} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-stone-200 p-3 hover:bg-stone-50"><span className="font-semibold">{brand.name}</span><input type="checkbox" className="h-5 w-5 accent-amber-700" checked={memberBrandIds.includes(brand.id)} onChange={e=>setMemberBrandIds(current=>e.target.checked?[...current,brand.id]:current.filter(id=>id!==brand.id))}/></label>)}</div>}<p className="mt-4 text-xs leading-6 text-stone-500">إلغاء التحديد يزيل وصول المستخدم إلى البراند فقط، ولا يحذف حسابه. الصلاحيات الحالية لكل براند تظل كما هي؛ وأي براند جديد سيُضاف بنفس دور وصلاحيات البراند الحالي.</p><div className="mt-5 flex gap-2"><button type="button" disabled={busy||loadingMemberBrands} onClick={()=>void saveBrandAccess()} className="flex-1 rounded-xl bg-[#241820] px-4 py-3 font-bold text-amber-200 disabled:opacity-50">{busy?'جارٍ الحفظ…':'حفظ البراندات المحددة'}</button><button type="button" onClick={()=>setBrandEditorMember(null)} className="rounded-xl border px-4 py-3">إلغاء</button></div></section></div>}
    {showForm && <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/60 p-4"><form onSubmit={submit} className="my-6 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
      <div className="mb-5 flex items-center justify-between"><div><h3 className="text-xl font-black">{editing?'تعديل المستخدم وصلاحياته':'إنشاء حساب ودعوة مستخدم'}</h3><p className="mt-1 text-xs text-stone-500">سيصله رابط آمن على بريده؛ ومن خلاله ينشئ كلمة مروره بنفسه. لا تكتب كلمة مرور نيابة عنه.</p></div><button type="button" onClick={()=>{setShowForm(false);setEditing(null);}} className="rounded-lg border p-2">×</button></div>
      {!editing && <div className="mb-4 grid gap-3 sm:grid-cols-2"><label className="text-sm font-bold">اسم العميل<input required className={inputClass+' mt-1'} value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})}/></label><label className="text-sm font-bold">Gmail / البريد الإلكتروني<input required type="email" dir="ltr" className={inputClass+' mt-1'} value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label></div>}
      <label className="mb-4 block text-sm font-bold">الدور<select className={inputClass+' mt-1'} value={form.role} onChange={e=>setForm({...form,role:e.target.value as Member['role']})}>{isPlatformAdmin && <><option value="owner">مالك</option><option value="admin">مدير</option></>}<option value="editor">محرر</option><option value="viewer">مشاهد</option></select></label>
      <div className="mb-5 rounded-xl border border-stone-200 p-4"><div className="mb-3 flex items-center gap-2 font-bold"><ShieldCheck size={17}/> الصلاحيات التفصيلية</div><div className="grid gap-3 sm:grid-cols-2">{permissionLabels.map(({key,label})=><label key={key} className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={Boolean(form.permissions[key])} onChange={e=>setForm({...form,permissions:{...form.permissions,[key]:e.target.checked}})}/><span>{label}</span></label>)}</div><p className="mt-3 text-xs text-stone-500">اختياراتك هي التي تحدد الوصول الفعلي، وليس اسم الدور وحده.</p></div>
      <div className="flex gap-2"><button disabled={busy} className="flex-1 rounded-xl bg-[#241820] px-4 py-3 font-bold text-amber-200 disabled:opacity-50">{busy?'جارٍ الحفظ…':'حفظ وإرسال الدعوة'}</button><button type="button" onClick={()=>{setShowForm(false);setEditing(null);}} className="rounded-xl border px-4 py-3">إلغاء</button></div>
    </form></div>}
  </section>;
}
