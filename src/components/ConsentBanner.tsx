import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../lib/lang-context';

const CONSENT_KEY = 'questo-consent';

export function ConsentBanner() {
  const { localePath } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleChoice = (choice: 'accepted' | 'essential') => {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify({ choice, updatedAt: new Date().toISOString() }));
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="Cookie and privacy consent"
      className="fixed bottom-4 start-4 end-4 sm:start-6 sm:end-auto sm:max-w-md z-50 rounded-xl border border-editorial-border bg-editorial-surface/95 backdrop-blur-md p-4 shadow-lg text-editorial-text font-sans"
    >
      <p className="text-xs leading-relaxed text-editorial-muted">
        Questo uses browser storage for preferences and may display Google AdSense ads using cookies.{' '}
        <Link to={localePath('/privacy')} className="underline text-editorial-text hover:text-accent">
          Privacy Policy
        </Link>
      </p>
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleChoice('accepted')}
          className="px-3.5 py-1.5 rounded-lg bg-editorial-text text-editorial-bg text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          Accept All
        </button>
        <button
          type="button"
          onClick={() => handleChoice('essential')}
          className="px-3.5 py-1.5 rounded-lg border border-editorial-border text-xs font-medium text-editorial-text hover:bg-editorial-surface-hover transition-colors cursor-pointer"
        >
          Essential Only
        </button>
      </div>
    </aside>
  );
}
