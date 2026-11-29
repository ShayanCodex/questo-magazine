import { useState, type FormEvent } from 'react';
import { EnvelopeIcon, CheckCircleIcon, RssIcon } from '@heroicons/react/24/outline';
import { useLanguage } from '../lib/lang-context';

const STORAGE_KEY = 'questo_newsletter_email';

export function NewsletterBox() {
  const { language } = useLanguage();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'subscribed'>(() => {
    if (typeof window !== 'undefined') {
      try {
        if (localStorage.getItem(STORAGE_KEY)) return 'subscribed';
      } catch {
        // Ignore storage errors
      }
    }
    return 'idle';
  });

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
      className="p-6 sm:p-8 rounded-2xl border border-editorial-border bg-editorial-surface-subtle/60 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <div className="inline-flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-widest text-editorial-muted">
            <EnvelopeIcon className="h-4 w-4" />
            <span>Questo Dispatch</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-editorial-text">
            {title}
          </h3>
          <p className="text-sm font-sans text-editorial-muted leading-relaxed">
            {subtitle}
          </p>
        </div>

        <a
          href="/feed.xml"
          className="inline-flex items-center gap-1.5 self-start sm:self-center px-3.5 py-2 rounded-full border border-editorial-border bg-editorial-surface text-xs font-sans font-medium text-editorial-text hover:border-editorial-text transition-colors shrink-0"
        >
          <RssIcon className="h-3.5 w-3.5" />
          <span>RSS Feed</span>
        </a>
      </div>

      {status === 'subscribed' ? (
        <div className="flex items-center gap-2 text-sm font-sans font-medium text-emerald-600 dark:text-emerald-400 pt-1">
          <CheckCircleIcon className="h-5 w-5 shrink-0" />
          <span>
            {language.code === 'ur'
              ? 'آپ کامیابی سے سبسکرائب ہو چکے ہیں۔'
              : language.code === 'ar'
                ? 'تم اشتراكك بنجاح.'
                : 'You are subscribed to Questo Dispatch.'}
          </span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <label htmlFor="questo-newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="questo-newsletter-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="flex-1 min-w-0 px-4 py-2.5 rounded-full border border-editorial-border bg-editorial-surface text-sm font-sans text-editorial-text placeholder:text-editorial-muted focus:outline-none focus:border-editorial-text"
          />
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="px-6 py-2.5 rounded-full bg-editorial-text text-editorial-bg text-sm font-sans font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer shrink-0"
          >
            {language.code === 'ur'
              ? 'سبسکرائب کریں'
              : language.code === 'ar'
                ? 'اشترك'
                : 'Subscribe'}
          </button>
        </form>
      )}
    </section>
  );
}
