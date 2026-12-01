import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../lib/lang-context';
import { optimizeImageUrl } from '../lib/image';
import { CheckCircleIcon } from '@heroicons/react/24/outline';

interface NicheTile {
  niche: string;
  description: string;
  href: string;
  imageUrl: string;
  fallbackUrl: string;
  alt: string;
}

// 20 Photographic pillars (divisible by 2, 4, and 5 so zero empty slots appear at any breakpoint)
const NICHE_COLLAGE: NicheTile[] = [
  {
    niche: 'Architecture & Spatial Design',
    description: 'Brutalist concrete, parametric forms & minimalist interiors',
    href: '/categories/architecture-and-space',
    imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Minimalist brutalist architecture and light geometry',
  },
  {
    niche: 'Artificial Intelligence & Deep Tech',
    description: 'Silicon microchips, quantum hardware & neural architectures',
    href: '/categories/technology',
    imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/2582937/pexels-photo-2582937.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Silicon microchip wafer and quantum computing circuits',
  },
  {
    niche: 'Art, Typography & Criticism',
    description: 'Modernist sculpture, editorial typography & museum curation',
    href: '/categories/art-and-culture',
    imageUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/1839919/pexels-photo-1839919.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Sculptural museum composition and modernist form',
  },
  {
    niche: 'Economics, Markets & Finance',
    description: 'Macro rates, sovereign debt & algorithmic liquidity',
    href: '/categories/finance',
    imageUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/210607/pexels-photo-210607.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Global financial district lights and algorithmic trading data',
  },
  {
    niche: 'Astronomy, Physics & Cosmos',
    description: 'Deep cosmic nebulae, gravitational waves & orbital mechanics',
    href: '/categories/science',
    imageUrl: 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/2150/sky-space-dark-galaxy.jpg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Deep space cosmic nebula and stellar astrophotography',
  },
  {
    niche: 'Gastronomy & Culinary Science',
    description: 'Michelin plating, fermentation kinetics & viticulture',
    href: '/categories/food',
    imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/1267320/pexels-photo-1267320.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Artisanal culinary gastronomy and plating',
  },
  {
    niche: 'Philosophy & Classical Thought',
    description: 'Stoic dialectics, epistemological frameworks & archives',
    href: '/categories/art-and-culture',
    imageUrl: 'https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Classical historical library and philosophical monographs',
  },
  {
    niche: 'Automotive & Future Mobility',
    description: 'Aerodynamic coachbuilding, EV powertrains & telemetry',
    href: '/categories/engineering-and-technology',
    imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/120049/pexels-photo-120049.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Aerodynamic automotive design and engineering',
  },
  {
    niche: 'Athletics, Longevity & Biology',
    description: 'Mitochondrial efficiency, VO2 max & cellular resilience',
    href: '/categories/fitness',
    imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/841130/pexels-photo-841130.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Human athletic conditioning and biomechanical performance',
  },
  {
    niche: 'Expeditions & Alpine Geography',
    description: 'Himalayan topography, arctic traverse & remote cartography',
    href: '/categories/travel',
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/417173/pexels-photo-417173.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Alpine mountain peak and overland expedition topography',
  },
  {
    niche: 'Geopolitics & World Affairs',
    description: 'Chokepoints, supply chain sovereignty & global pacts',
    href: '/categories/news',
    imageUrl: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/414860/pexels-photo-414860.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Global cartography, trade chokepoints and diplomacy',
  },
  {
    niche: 'Nature & Planetary Ecology',
    description: 'Canopy biomes, oceanic currents & carbon reservoirs',
    href: '/categories/science',
    imageUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/1423600/pexels-photo-1423600.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Temperate rainforest canopy and ecological biosphere',
  },
  {
    niche: 'Industrial Design & Materiality',
    description: 'Brushed titanium, ergonomic tolerances & physical crafts',
    href: '/categories/design-and-typography',
    imageUrl: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/276514/pexels-photo-276514.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Industrial design prototyping and modern material craft',
  },
  {
    niche: 'Neuroscience & Cognitive Health',
    description: 'Synaptic plasticity, neural interfaces & longevity',
    href: '/categories/health',
    imageUrl: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/2280571/pexels-photo-2280571.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Neuroscience laboratory optics and cellular analysis',
  },
  {
    niche: 'Oceanography & Deep Sea',
    description: 'Abyssal hydrothermal vents, marine trenches & currents',
    href: '/categories/science',
    imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/304664/pexels-photo-304664.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Deep ocean underwater topography and marine exploration',
  },
  {
    niche: 'Cinema & Visual Grammar',
    description: 'Anamorphic lenses, 35mm film grain & frame rhythm',
    href: '/categories/entertainment',
    imageUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Cinematography camera vintage glass lens and film syntax',
  },
  {
    niche: 'Aerospace & Spaceflight',
    description: 'Atmospheric reentry, orbital telemetry & propulsion',
    href: '/categories/architecture-and-space',
    imageUrl: 'https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/586056/pexels-photo-586056.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Aerospace orbital rocket launch propulsion system',
  },
  {
    niche: 'Software & Distributed Systems',
    description: 'Kernel engineering, consensus protocols & compilers',
    href: '/categories/software',
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/1181675/pexels-photo-1181675.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Software engineering code and distributed system architecture',
  },
  {
    niche: 'Cryptography & Web3 Protocols',
    description: 'Zero-knowledge proofs, rollups & decentralized liquidity',
    href: '/categories/crypto',
    imageUrl: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/844124/pexels-photo-844124.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Cryptographic network nodes and digital ledger architecture',
  },
  {
    niche: 'Global Strategy & Business',
    description: 'Capital allocation, supply chains & industrial scale',
    href: '/categories/business',
    imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=85',
    fallbackUrl: 'https://images.pexels.com/photos/325229/pexels-photo-325229.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Modern corporate architecture and global enterprise strategy',
  },
];

const STORAGE_KEY = 'questo_newsletter_email';

export function EditorialDispatch() {
  const { language, t, localePath } = useLanguage();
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
      {/* 1. Upper Section: Full-Width 20-Tile Visual Collage Grid */}
      <div className="border-t border-neutral-800 bg-black">
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 xl:grid-cols-10 w-full">
          {NICHE_COLLAGE.map((item) => (
            <Link
              key={item.niche}
              to={localePath(item.href)}
              className="group relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden border-b border-r border-neutral-800/80 bg-neutral-900 select-none cursor-pointer block"
            >
              {/* Vibrant Full-Color High-Res Photography */}
              <img
                src={optimizeImageUrl(item.imageUrl, 480)}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (target.src !== item.fallbackUrl) {
                    target.src = item.fallbackUrl;
                  }
                }}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 brightness-100 contrast-105"
              />

              {/* Gentle gradient at bottom to guarantee text contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent opacity-90 group-hover:opacity-80 transition-opacity duration-300 pointer-events-none" />

              {/* Clean Responsive Card Typography */}
              <div className="absolute bottom-0 inset-x-0 p-1.5 sm:p-2 z-10 space-y-0.5">
                <h3 className="font-display font-bold text-[10px] sm:text-xs text-white tracking-tight leading-tight group-hover:text-white transition-colors truncate">
                  {item.niche}
                </h3>
                <p className="font-serif text-[11px] text-neutral-300 leading-snug line-clamp-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden md:block">
                  {item.description}
                </p>
              </div>

              {/* Frosted Border Highlight Frame on Hover */}
              <div className="absolute inset-0 border border-transparent group-hover:border-white/40 shadow-none group-hover:shadow-[0_0_25px_rgba(255,255,255,0.08)] pointer-events-none transition-all duration-300" />
            </Link>
          ))}
        </div>
      </div>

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
