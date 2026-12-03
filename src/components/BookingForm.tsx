
import { useState } from 'react';
import { CalendarCheck, CheckCircle2, Clock, ShieldCheck, Sparkles } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { BookingInput, Service } from '@/lib/types';
import { useLanguage } from '@/lib/language';

interface BookingFormProps {
  service: Service;
  onDone: () => void;
}

const timeSlots = [
  '10:00 صباحاً',
  '12:00 ظهراً',
  '2:00 ظهراً',
  '4:00 عصراً',
  '6:00 مساءً',
  '8:00 مساءً',
  '10:00 مساءً',
];

export default function BookingForm({ service, onDone }: BookingFormProps) {
  const { t } = useLanguage();

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [done, setDone] = useState(false);

  const [form, setForm] = useState({
    customer_name: '',
    phone: '',
    city: '',
    preferred_date: '',
    preferred_time: '',
    notes: '',
  });

  // حساب تاريخ اليوم بالتوقيت المحلي بدلاً من UTC
  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    if (!form.preferred_time) {
      setErrorMsg(
        t.dir === 'rtl'
          ? 'من فضلك اختر الوقت المناسب للحجز.'
          : 'Please select your preferred booking time.'
      );
      return;
    }

    // توحيد صيغة رقم الهاتف المصري
    let normalizedPhone = form.phone.replace(/[^\d+]/g, '');

    if (normalizedPhone.startsWith('+20')) {
      normalizedPhone = '0' + normalizedPhone.slice(3);
    } else if (normalizedPhone.startsWith('0020')) {
      normalizedPhone = '0' + normalizedPhone.slice(4);
    } else if (
      normalizedPhone.startsWith('20') &&
      normalizedPhone.length === 13
    ) {
      normalizedPhone = '0' + normalizedPhone.slice(2);
    }

    // التحقق من صحة رقم الموبايل المصري
    if (!/^01[0125]\d{8}$/.test(normalizedPhone)) {
      setErrorMsg(
        t.dir === 'rtl'
          ? 'رقم الهاتف غير صحيح. أدخل رقم موبايل مصري مكون من 11 رقم.'
          : 'Invalid phone number. Enter a valid 11-digit Egyptian mobile number.'
      );
      return;
    }

    if (!form.city.trim()) {
      setErrorMsg(
        t.dir === 'rtl'
          ? 'من فضلك اكتب المدينة.'
          : 'Please enter your city.'
      );
      return;
    }

    setSubmitting(true);

    try {
      const payload: BookingInput = {
        brand_id: service.brand_id,
        service_id: service.id,
        customer_name: form.customer_name.trim(),
        phone: normalizedPhone,
        city: form.city.trim(),
        preferred_date: form.preferred_date,
        preferred_time: form.preferred_time,
        notes: form.notes.trim() || null,
      };

      const { error } = await supabase
        .from('bookings')
        .insert(payload);

      if (error) {
        throw error;
      }

      setDone(true);
    } catch {
      setErrorMsg(
        t.dir === 'rtl'
          ? 'تعذر إرسال طلب الحجز. تأكد من اتصال الإنترنت وحاول مرة أخرى.'
          : 'Could not submit your booking. Check your internet connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const field = (label: string, node: React.ReactNode) => (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-burgundy-800">
        {label}
      </span>
      {node}
    </label>
  );

  if (done) {
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-100">
          <CheckCircle2 className="h-10 w-10 text-emerald-600" />
        </div>

        <h3 className="mt-6 font-display text-2xl font-bold text-burgundy-900">
          {t.booking.successTitle}
        </h3>

        <p className="mt-3 max-w-sm text-sm leading-7 text-burgundy-950/70">
          {t.booking.successService}: «{service.name_ar}» — {t.booking.successDesc}
        </p>

        <button onClick={onDone} className="btn-gold mt-8">
          {t.booking.done}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-2xl border border-gold-400/40 bg-gold-400/10 p-4">
        <p className="text-xs font-medium text-burgundy-950/60">
          {t.booking.selectedService}
        </p>

        <p className="mt-1 font-bold text-burgundy-900">
          {service.name_ar}
        </p>

        <div className="mt-1 flex items-center gap-3 text-xs font-bold text-gold-600">
          <span>
            {t.categoryPage.startFrom}{' '}
            {Number(service.price_from).toLocaleString('ar-EG')}{' '}
            {t.categories.currency}
          </span>

          {service.duration_minutes && (
            <span className="flex items-center gap-1 text-burgundy-950/50">
              <Clock className="h-3.5 w-3.5" />
              {service.duration_minutes} {t.categoryPage.durationMin}
            </span>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {field(
          t.booking.fullName,
          <input
            required
            value={form.customer_name}
            onChange={(e) =>
              setForm({ ...form, customer_name: e.target.value })
            }
            className="input-premium"
            placeholder={t.booking.fullNamePlaceholder}
          />
        )}

        {field(
          t.booking.phone,
          <input
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={(e) =>
              setForm({ ...form, phone: e.target.value })
            }
            className="input-premium"
            placeholder={t.booking.phonePlaceholder}
          />
        )}

        {field(
          t.booking.city,
          <input
            required
            value={form.city}
            onChange={(e) =>
              setForm({ ...form, city: e.target.value })
            }
            className="input-premium"
            placeholder={t.booking.cityPlaceholder}
          />
        )}

        {field(
          t.booking.preferredDate,
          <input
            required
            type="date"
            min={today}
            value={form.preferred_date}
            onChange={(e) =>
              setForm({ ...form, preferred_date: e.target.value })
            }
            className="input-premium"
          />
        )}
      </div>

      <div>
        <span className="mb-2 block text-xs font-bold text-burgundy-800">
          {t.booking.preferredTime} *
        </span>

        <div className="flex flex-wrap gap-2">
          {timeSlots.map((slot) => (
            <button
              key={slot}
              type="button"
              aria-pressed={form.preferred_time === slot}
              onClick={() => {
                setForm({ ...form, preferred_time: slot });
                setErrorMsg('');
              }}
              className={`rounded-full px-4 py-2 text-xs font-bold transition-all duration-200 ${
                form.preferred_time === slot
                  ? 'bg-burgundy-700 text-gold-300 shadow-md'
                  : 'border border-burgundy-200 bg-white text-burgundy-800 hover:border-gold-400'
              }`}
            >
              {slot}
            </button>
          ))}
        </div>
      </div>

      {field(
        t.booking.notes,
        <textarea
          value={form.notes}
          rows={3}
          onChange={(e) =>
            setForm({ ...form, notes: e.target.value })
          }
          className="input-premium resize-none"
          placeholder={t.booking.notesPlaceholder}
        />
      )}

      <div className="flex items-start gap-2 rounded-xl bg-burgundy-100/70 p-3 text-[11px] leading-5 text-burgundy-800">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-burgundy-600" />
        {t.booking.privacyNote}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="btn-gold w-full disabled:opacity-60"
      >
        {submitting ? (
          <Sparkles className="h-4 w-4 animate-pulse" />
        ) : (
          <CalendarCheck className="h-4 w-4" />
        )}

        {submitting ? t.booking.submitting : t.booking.submit}
      </button>

      {errorMsg && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-center text-xs font-bold text-red-700"
        >
          {errorMsg}
        </p>
      )}
    </form>
  );
}
