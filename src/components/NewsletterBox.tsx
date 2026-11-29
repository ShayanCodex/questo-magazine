import { useState, useEffect, type FormEvent } from 'react';
import { CheckCircleIcon } from '@heroicons/react/24/outline';
import { useLanguage } from '../lib/lang-context';

const STORAGE_KEY = 'questo_newsletter_email';

export function NewsletterBox() {
  const { language } = useLanguage();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'subscribed'>('idle');

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY)) {
        setStatus('subscribed');
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) return;

    setStatus('submitting');
    const endpoint = import.meta.env.VITE_NEWSLETTER_ENDPOINT;
    if (endpoint) {
      try {
        await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: trimmed, locale: language.code }),
        });
      } catch {
        // Fallback to local persistence
      }
    }

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, trimmed);
      } catch {
        // Ignore storage errors
      }
    }
    setStatus('subscribed');
    setEmail('');
  };

  const title =
    language.code === 'ur'
      ? 'ہفتہ وار ایڈیٹوریل ڈائجسٹ حاصل کریں'
      : language.code === 'ar'
        ? 'اشترك في النشرة الأسبوعية'
        : 'Get the Weekly Editorial Dispatch';

  const subtitle =
    language.code === 'ur'
      ? 'فنانس، سسٹمز ڈیزائن اور عالمی معیشت پر منتخب تحریریں براہ راست ای میل یا آر ایس ایس کے ذریعے۔'
      : language.code === 'ar'
        ? 'مقالات مختارة في الاقتصاد والأنظمة والتصميم مباشرة عبر البريد أو RSS.'
        : 'Curated long-form dispatches on systems, markets, and design delivered without noise or tracking.';

  return (
    <section
      aria-label="Newsletter subscription"
      className="relative overflow-hidden rounded-2xl bg-[#0e0e0e] text-white"
    >
      <div className="absolute inset-0 z-0">
        <img
          src="/images/newsletter-bg.jpg"
          alt="Vintage typewriter and editorial notebook"
          loading="lazy"
          className="w-full h-full object-cover object-center opacity-50 contrast-105 select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0e0e0e]/85 via-[#0e0e0e]/65 to-[#0e0e0e]/90" />
      </div>

      <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-12 text-center max-w-xl mx-auto space-y-5">
        <div className="space-y-1.5">
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {title}
          </h3>
          <p className="text-sm font-sans text-neutral-300 leading-relaxed">
            {subtitle}
          </p>
        </div>

        {status === 'subscribed' ? (
          <div className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-emerald-950/85 border border-emerald-400/50 text-sm font-sans font-medium text-emerald-100">
            <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-400" />
            <span>
              {language.code === 'ur'
                ? 'آپ کامیابی سے سبسکرائب ہو چکے ہیں۔'
                : language.code === 'ar'
                  ? 'تم اشتراكك بنجاح.'
                  : 'You are subscribed to Questo Dispatch.'}
            </span>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row items-stretch sm:items-center bg-white rounded-2xl sm:rounded-full p-1 max-w-md mx-auto shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
          >
            <label htmlFor="questo-newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="questo-newsletter-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 min-w-0 px-4 sm:px-5 py-2.5 bg-transparent border-0 text-sm font-sans text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="px-6 py-2.5 rounded-xl sm:rounded-full bg-[#c81e2b] hover:bg-[#a91823] text-white text-sm font-sans font-semibold transition-colors disabled:opacity-60 cursor-pointer shrink-0"
            >
              {language.code === 'ur'
                ? 'سبسکرائب کریں'
                : language.code === 'ar'
                  ? 'اشترك'
                  : 'Subscribe'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
