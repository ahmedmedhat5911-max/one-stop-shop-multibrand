import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { LockKeyhole, ShieldCheck, Phone } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const inputClass = 'w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100';

export default function AuthCallbackPage() {
  const [ready, setReady] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let alive = true;
    const checkSession = async () => {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (!alive) return;
      setHasSession(Boolean(data.session));
      if (sessionError) setError('تعذر التحقق من رابط البريد. اطلب رابطًا جديدًا وحاول مرة أخرى.');
      setReady(true);
    };
    void checkSession();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!alive) return;
      setHasSession(Boolean(session));
      setReady(true);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  const savePassword = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    const normalizedPhone = phone.trim().replace(/[\\s()-]/g, '');
    if (!/^\\+[1-9]\\d{7,14}$/.test(normalizedPhone)) {
      setError('اكتب رقم الهاتف بصيغة دولية، مثل +2010xxxxxxxx.');
      return;
    }
    if (password.length < 8) {
      setError('كلمة المرور يجب ألا تقل عن 8 أحرف.');
      return;
    }
    if (password !== confirmPassword) {
      setError('كلمتا المرور غير متطابقتين.');
      return;
    }
    setBusy(true);
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      setError('انتهت جلسة التحقق. افتح رابط البريد مرة أخرى وجرّب.');
      setBusy(false);
      return;
    }
    const { error: updateError } = await supabase.auth.updateUser({
      password,
      data: { ...userData.user.user_metadata, phone: normalizedPhone },
    });
    if (updateError) {
      setError(updateError.message);
      setBusy(false);
      return;
    }
    setMessage('تم حفظ كلمة المرور ورقم الهاتف في الحساب. يمكنك الآن الدخول باستخدام بريدك الإلكتروني وكلمة المرور.');
    setBusy(false);
    window.setTimeout(() => { window.location.href = '/#/admin'; }, 1800);
  };

  return <main dir="rtl" className="flex min-h-screen items-center justify-center bg-[#21151c] px-4 py-10 text-white">
    <section className="w-full max-w-md rounded-3xl border border-amber-300/20 bg-white p-7 text-stone-900 shadow-2xl">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700"><LockKeyhole size={26}/></div>
      <p className="mt-5 text-center text-xs font-black tracking-[0.2em] text-amber-700">ONE STOP SHOP</p>
      <h1 className="mt-2 text-center text-2xl font-black">إعداد بيانات الحساب</h1>
      {!ready ? <p className="mt-6 text-center text-sm text-stone-500">جارٍ التحقق من رابط البريد الإلكتروني…</p> : !hasSession ? <div className="mt-6 rounded-xl bg-amber-50 p-4 text-center text-sm leading-7 text-stone-700">الرابط غير صالح أو انتهت صلاحيته، أو لم يتم فتحه بشكل صحيح. ارجع إلى صفحة الدخول واطلب إرسال رابط جديد.</div> : <form onSubmit={savePassword} className="mt-6 space-y-4">
        <p className="text-center text-sm leading-7 text-stone-600">أنشئ كلمة مرور قوية، وسجّل رقم هاتفك بصيغته الدولية.</p>
        <label className="block text-sm font-bold">رقم الهاتف المحمول
          <span className="relative mt-2 block"><Phone size={17} className="absolute right-3 top-3.5 text-stone-400"/><input required type="tel" autoComplete="tel" inputMode="tel" placeholder="+2010xxxxxxxx" dir="ltr" className={inputClass+' pr-10'} value={phone} onChange={e=>setPhone(e.target.value)}/></span>
          <span className="mt-1 block text-xs font-normal text-stone-500">اكتب مفتاح الدولة، مثال مصر +20.</span>
        </label>
        <label className="block text-sm font-bold">كلمة المرور الجديدة<input required minLength={8} type="password" autoComplete="new-password" dir="ltr" className={inputClass+' mt-2'} value={password} onChange={e=>setPassword(e.target.value)}/></label>
        <label className="block text-sm font-bold">أعد كتابة كلمة المرور للتأكيد<input required minLength={8} type="password" autoComplete="new-password" dir="ltr" className={inputClass+' mt-2'} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)}/></label>
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
        <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#241820] px-5 py-3.5 font-bold text-amber-200 disabled:opacity-50">{busy?'جارٍ حفظ البيانات…':'حفظ البيانات والدخول'}<ShieldCheck size={17}/></button>
      </form>}
      {error && !hasSession && <p className="mt-4 text-center text-xs text-red-600">{error}</p>}
      <p className="mt-5 rounded-xl bg-amber-50 p-3 text-xs leading-6 text-stone-600">استعادة كلمة المرور بالبريد الإلكتروني متاحة حاليًا. استعادة الحساب برسالة SMS ستعمل بعد تفعيل مزوّد الرسائل والتحقق من رقم الهاتف.</p>
      <a href="/#/admin" className="mt-6 block text-center text-sm font-bold text-amber-800 underline underline-offset-4">العودة إلى صفحة تسجيل الدخول</a>
    </section>
  </main>;
}
