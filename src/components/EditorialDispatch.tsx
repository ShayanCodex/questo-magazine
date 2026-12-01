import { useState, useEffect } from 'react';
import { useLanguage } from '../lib/lang-context';
import { CheckCircleIcon } from '@heroicons/react/24/outline';

const STORAGE_KEY = 'questo_newsletter_email';

export function EditorialDispatch() {
  const { language, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY)) {
        setSubmitted(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) return;

    setSubmitting(true);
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
    setSubmitting(false);
    setSubmitted(true);
    setEmail('');
  };

  return (
    <section className="w-full rounded-2xl border border-neutral-800 overflow-hidden bg-black text-white mt-16 sm:mt-24">

      {/* 2. Bottom Newsletter Banner Directly Above Footer (Curved Arch + Typewriter Bg, Input/Title/Button Only) */}
      <div className="relative overflow-hidden bg-[#0e0e0e]">
        {/* Curved Arch Transition from Collage */}
        <div className="relative z-20 w-full overflow-hidden leading-none pointer-events-none bg-black">
          <svg
            viewBox="0 0 1440 48"
            preserveAspectRatio="none"
            className="block w-full h-7 sm:h-11 text-[#0e0e0e]"
            aria-hidden="true"
          >
            <path
              d="M0,48 Q720,-16 1440,48 L1440,48 L0,48 Z"
              fill="currentColor"
            />
          </svg>
        </div>

        {/* Typewriter Editorial Background Photography */}
        <div className="relative">
          <div className="absolute inset-0 z-0">
            <img
              src="/images/newsletter-bg.jpg"
              alt="Vintage typewriter and editorial notebook"
              loading="lazy"
              className="w-full h-full object-cover object-center opacity-55 contrast-105 select-none"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0e0e0e]/90 via-[#0e0e0e]/60 to-[#0e0e0e]/90" />
          </div>

          {/* Centered Clean Form: Title, Subtitle, Input + Button Only (Zero Tags) */}
          <div className="relative z-10 max-w-2xl mx-auto text-center px-4 sm:px-6 py-16 sm:py-24 space-y-6">
            <div className="space-y-2.5">
              <h2 className="font-display font-bold text-3xl sm:text-4xl lg:text-[42px] tracking-tight text-white leading-tight drop-shadow-sm">
                {t.newsletterTitle}
              </h2>
              <p className="font-sans text-sm sm:text-base text-neutral-300 leading-relaxed max-w-lg mx-auto">
                {t.newsletterSubtitle}
              </p>
            </div>

            <div className="pt-1 max-w-md mx-auto">
              {submitted ? (
                <div className="p-4 bg-emerald-950/85 border border-emerald-400/50 text-emerald-100 flex items-center justify-center gap-2.5 text-sm font-sans font-medium rounded-full backdrop-blur-md">
                  <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-400" />
                  <span>{t.newsletterSuccess}</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center bg-white rounded-2xl sm:rounded-full p-1 shadow-[0_12px_40px_rgba(0,0,0,0.65)]"
                >
                  <label htmlFor="questo-dispatch-email" className="sr-only">
                    {t.newsletterPlaceholder}
                  </label>
                  <input
                    id="questo-dispatch-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.newsletterPlaceholder}
                    required
                    className="flex-1 min-w-0 bg-transparent border-0 outline-none focus:outline-none focus:ring-0 text-neutral-900 font-sans text-sm placeholder:text-neutral-400 px-4 sm:px-5 py-2.5"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl sm:rounded-full px-6 py-2.5 bg-[#c81e2b] hover:bg-[#a91823] text-white font-sans font-semibold text-sm transition-colors disabled:opacity-60 shrink-0 cursor-pointer"
                  >
                    {t.newsletterButton}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default EditorialDispatch;
