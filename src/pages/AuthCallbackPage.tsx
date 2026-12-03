import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { LockKeyhole, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const inputClass = 'w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100';

export default function AuthCallbackPage() {
  const [ready, setReady] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
    if (password.length < 8) {
      setError('كلمة المرور يجب ألا تقل عن 8 أحرف.');
      return;
    }
    if (password !== confirmPassword) {
      setError('كلمتا المرور غير متطابقتين.');
      return;
    }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
      setBusy(false);
      return;
    }
    setMessage('تم حفظ كلمة المرور بنجاح. يمكنك الآن الدخول إلى حسابك.');
    setBusy(false);
    window.setTimeout(() => { window.location.href = '/#/admin'; }, 1200);
  };

  return <main dir="rtl" className="flex min-h-screen items-center justify-center bg-[#21151c] px-4 py-10 text-white">
    <section className="w-full max-w-md rounded-3xl border border-amber-300/20 bg-white p-7 text-stone-900 shadow-2xl">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700"><LockKeyhole size={26}/></div>
      <p className="mt-5 text-center text-xs font-black tracking-[0.2em] text-amber-700">ONE STOP SHOP</p>
      <h1 className="mt-2 text-center text-2xl font-black">إنشاء كلمة المرور</h1>
      {!ready ? <p className="mt-6 text-center text-sm text-stone-500">جارٍ التحقق من رابط البريد الإلكتروني…</p> : !hasSession ? <div className="mt-6 rounded-xl bg-amber-50 p-4 text-center text-sm leading-7 text-stone-700">الرابط غير صالح أو انتهت صلاحيته، أو لم يتم فتحه بشكل صحيح. ارجع إلى صفحة الدخول واطلب إرسال رابط جديد.</div> : <form onSubmit={savePassword} className="mt-6 space-y-4">
        <p className="text-center text-sm leading-7 text-stone-600">اختر كلمة مرور خاصة بحسابك. استخدم 8 أحرف على الأقل.</p>
        <label className="block text-sm font-bold">كلمة المرور الجديدة<input required minLength={8} type="password" autoComplete="new-password" dir="ltr" className={inputClass+' mt-2'} value={password} onChange={e=>setPassword(e.target.value)}/></label>
        <label className="block text-sm font-bold">تأكيد كلمة المرور<input required minLength={8} type="password" autoComplete="new-password" dir="ltr" className={inputClass+' mt-2'} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)}/></label>
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
        <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#241820] px-5 py-3.5 font-bold text-amber-200 disabled:opacity-50">{busy?'جارٍ حفظ كلمة المرور…':'حفظ كلمة المرور والدخول'}<ShieldCheck size={17}/></button>
      </form>}
      {error && !hasSession && <p className="mt-4 text-center text-xs text-red-600">{error}</p>}
      <a href="/#/admin" className="mt-6 block text-center text-sm font-bold text-amber-800 underline underline-offset-4">العودة إلى صفحة تسجيل الدخول</a>
    </section>
  </main>;
}
