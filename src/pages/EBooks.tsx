import { useState, useMemo, useEffect, useDeferredValue } from 'react';
import { useLocation } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  SparklesIcon,
  AcademicCapIcon,
  BeakerIcon,
  FilmIcon,
} from '@heroicons/react/24/outline';
import type { EBook } from '../lib/types';
import { useLanguage } from '../lib/lang-context';
import { Seo } from '../components/Seo';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { PdfReaderModal } from '../components/PdfReaderModal';
import { BookCard } from '../components/BookCard';
import { Pagination } from '../components/Pagination';
import { AdSlot } from '../components/ads/AdSlot';
import { cn } from '../lib/utils';
import { loadJsonAsset } from '../lib/content';
import {
  fetchCulinaryRecipe,
  fetchClinicalDrugInfo,
  fetchAcademicSummary,
  fetchCulturalMedia,
  type CulinaryRecipe,
  type ClinicalDrugInfo,
  type AcademicSummary,
  type CulturalMediaItem,
} from '../services/externalApis';

const CATEGORIES = [
  'All',
  'Philosophy & Ethics',
  'Economics & Commerce',
  'Architecture & Space',
  'Science & Biology',
  'Literature & Arts',
  'History & Strategy',
];

export function EBooks() {
  const { pathname } = useLocation();
  const { t, localePath } = useLanguage();

  const [ebooksList, setEbooksList] = useState<EBook[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePdfBook, setActivePdfBook] = useState<EBook | null>(null);
  const [readerOpen, setReaderOpen] = useState(false);

  useEffect(() => {
    let active = true;
    loadJsonAsset<EBook[]>('ebooks-cards.json')
      .then((cards) => {
        if (active && Array.isArray(cards)) {
          setEbooksList(cards);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Live Knowledge Hubs State (Prefetched in parallel with fast 2.5s timeout + fallback)
  const [hubTab, setHubTab] = useState<'gastronomy' | 'clinical' | 'encyclopedic' | 'cinema'>('gastronomy');
  const [hubLoading, setHubLoading] = useState(true);
  const [recipes, setRecipes] = useState<CulinaryRecipe[]>([]);
  const [clinicalInfo, setClinicalInfo] = useState<ClinicalDrugInfo | null>(null);
  const [academicSummary, setAcademicSummary] = useState<AcademicSummary | null>(null);
  const [mediaItems, setMediaItems] = useState<CulturalMediaItem[]>([]);

  useEffect(() => {
    let active = true;
    setHubLoading(true);
    Promise.allSettled([
      fetchCulinaryRecipe('bread'),
      fetchClinicalDrugInfo('metformin'),
      fetchAcademicSummary('Stoicism'),
      fetchCulturalMedia('cyberpunk'),
    ]).then(([rRes, cRes, aRes, mRes]) => {
      if (!active) return;
      if (rRes.status === 'fulfilled') setRecipes(rRes.value);
      if (cRes.status === 'fulfilled') setClinicalInfo(cRes.value);
      if (aRes.status === 'fulfilled') setAcademicSummary(aRes.value);
      if (mRes.status === 'fulfilled') setMediaItems(mRes.value);
      setHubLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  // Deferred search value guarantees zero typing lag or stutter on 3000+ items
  const deferredQuery = useDeferredValue(searchQuery);

  const filteredEbooks = useMemo(() => {
    let list = ebooksList;

    if (selectedCategory !== 'All') {
      list = list.filter((b) => b.category === selectedCategory);
    }

    if (deferredQuery.trim()) {
      const q = deferredQuery.toLowerCase().trim();
      list = list.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          (b.subdiscipline && b.subdiscipline.toLowerCase().includes(q))
      );
    }

    return list;
  }, [ebooksList, selectedCategory, deferredQuery]);

  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 24;

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery]);

  const totalPages = Math.ceil(filteredEbooks.length / PAGE_SIZE) || 1;
  const paginatedEbooks = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredEbooks.slice(start, start + PAGE_SIZE);
  }, [filteredEbooks, currentPage]);

  const handleOpenReader = (book: EBook) => {
    setActivePdfBook(book);
    setReaderOpen(true);
  };

  const breadcrumbs = [
    { label: t.home, href: localePath('/') },
    { label: t.ebooks || 'Public Domain E-Books' },
  ];

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${t.ebooks || 'Public Domain E-Books'} — Questo Open Heritage Library`,
    description: 'Verified public-domain foundation monographs with direct in-browser reading.',
    url: `https://questo-magazine.org${pathname}`,
    hasPart: paginatedEbooks.map((b) => ({
      '@type': 'Book',
      name: b.title,
      author: {
        '@type': 'Person',
        name: b.author,
      },
      url: `https://questo-magazine.org${localePath(`/ebooks/${b.slug}`)}`,
      bookFormat: 'https://schema.org/EBook',
      isAccessibleForFree: true,
    })),
  };

  return (
    <>
      <Seo
        title={`${t.ebooks || 'Public Domain E-Books'} — Open Heritage Library`}
        description="Curated digital library of verified public-domain foundation texts in philosophy, architecture, science, economics, and literature with direct PDF reading."
        pathname={pathname}
        customJsonLd={JSON.stringify(collectionJsonLd)}
      />

      <div className="max-w-7xl mx-auto space-y-8 sm:space-y-16 min-w-0 overflow-x-hidden">
        {/* Header & Taxonomy Navigation */}
        <header className="space-y-5 sm:space-y-6">
          <Breadcrumbs items={breadcrumbs} />

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 pb-5 sm:pb-6 border-b border-editorial-border">
            <div className="space-y-2.5 sm:space-y-3 max-w-3xl min-w-0">
              <h1 className="font-display font-bold text-2xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-editorial-text">
                {t.ebooks || 'Public Domain E-Books'}
              </h1>
              <p className="font-serif text-sm sm:text-lg text-editorial-muted leading-relaxed line-clamp-3 sm:line-clamp-none">
                An open repository of foundational intellectual masterworks preserved in the public domain. Read online in our minimalist reader or download original scanned editions with zero telemetry and zero server paywalls.
              </p>
            </div>

            <div className="text-start md:text-end shrink-0">
              <span className="font-display font-bold text-xl sm:text-3xl text-editorial-text block tabular-nums">
                {filteredEbooks.length} / {ebooksList.length}
              </span>
              <span className="text-[11px] sm:text-xs font-sans uppercase tracking-widest text-editorial-muted">
                Monographs Ingested
              </span>
            </div>
          </div>

          {/* Search Bar & Category Filter Carousel */}
          <div className="space-y-4 pt-2">
            {/* Search Input */}
            <div className="relative max-w-xl">
              <MagnifyingGlassIcon className="absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-editorial-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, original author, Stoicism, or key theme..."
                className="w-full bg-editorial-surface border border-editorial-border rounded-full py-2.5 ps-10 pe-4 text-xs sm:text-sm font-sans text-editorial-text placeholder:text-editorial-muted/70 focus:outline-none focus:border-editorial-text transition-colors shadow-2xs"
              />
            </div>

            {/* Category Pills Slider */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      'px-3.5 py-1.5 rounded-full text-xs font-sans font-medium whitespace-nowrap transition-all cursor-pointer border select-none',
                      isSelected
                        ? 'bg-editorial-text text-editorial-bg border-editorial-text shadow-xs'
                        : 'bg-editorial-surface border-editorial-border text-editorial-muted hover:text-editorial-text hover:border-editorial-text'
                    )}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* Above-the-Fold Ad Container (Zero CLS) */}
        <AdSlot slotType="above-fold" />

        {/* E-Books Grid */}
        <section className="space-y-6">
          {filteredEbooks.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-editorial-border rounded-lg space-y-3">
              <p className="font-serif text-lg text-editorial-muted">
                No public-domain works match your filter query.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-full border border-editorial-border text-xs font-sans font-medium text-editorial-text hover:bg-editorial-surface cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Wide & Compact Horizontal Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {paginatedEbooks.map((book, idx) => {
                  const detailUrl = localePath(`/ebooks/${book.slug}`);

                  return (
                    <BookCard
                      key={book.slug}
                      book={book}
                      detailUrl={detailUrl}
                      onReadOnline={handleOpenReader}
                      priority={idx < 8}
                    />
                  );
                })}
              </div>

              {/* Pagination Controls */}
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(page) => {
                  setCurrentPage(page);
                  if (typeof window !== 'undefined') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                totalItems={filteredEbooks.length}
                pageSize={PAGE_SIZE}
                itemsLabel="monographs"
              />
            </div>
          )}
        </section>

        {/* Live Academic & Public Knowledge Hubs Section */}
        <section className="pt-10 sm:pt-12 border-t border-editorial-border space-y-6 sm:space-y-8 min-w-0">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-sans font-semibold uppercase tracking-widest text-editorial-muted">
              <SparklesIcon className="h-3.5 w-3.5 text-editorial-text shrink-0" />
              <span>Free Public APIs • Dynamic Edge Telemetry</span>
            </div>
            <h2 className="font-display font-bold text-xl sm:text-3xl uppercase tracking-tight text-editorial-text">
              Real-Time Academic & Cultural Knowledge Hubs
            </h2>
            <p className="font-serif text-xs sm:text-base text-editorial-muted max-w-3xl">
              Live telemetry aggregated from keyless public APIs (TheMealDB, OpenFDA, Wikimedia, and Jikan), pairing verified classical heritage with modern computational research.
            </p>
          </div>

          {/* Hub Tab Switcher - 2x2 grid on mobile, inline pill bar on desktop */}
          <div className="grid grid-cols-2 sm:inline-flex rounded-2xl sm:rounded-full border border-editorial-border bg-editorial-surface p-1 shadow-2xs text-[11px] sm:text-xs font-sans w-full sm:w-auto gap-1">
            <button
              type="button"
              onClick={() => setHubTab('gastronomy')}
              className={cn(
                'px-2.5 sm:px-4 py-2 sm:py-1.5 rounded-xl sm:rounded-full transition-all cursor-pointer font-medium flex items-center justify-center gap-1.5 min-w-0',
                hubTab === 'gastronomy'
                  ? 'bg-editorial-text text-editorial-bg shadow-xs'
                  : 'text-editorial-muted hover:text-editorial-text'
              )}
            >
              <BeakerIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Gastronomy</span>
            </button>
            <button
              type="button"
              onClick={() => setHubTab('clinical')}
              className={cn(
                'px-2.5 sm:px-4 py-2 sm:py-1.5 rounded-xl sm:rounded-full transition-all cursor-pointer font-medium flex items-center justify-center gap-1.5 min-w-0',
                hubTab === 'clinical'
                  ? 'bg-editorial-text text-editorial-bg shadow-xs'
                  : 'text-editorial-muted hover:text-editorial-text'
              )}
            >
              <ShieldCheckIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Clinical Data</span>
            </button>
            <button
              type="button"
              onClick={() => setHubTab('encyclopedic')}
              className={cn(
                'px-2.5 sm:px-4 py-2 sm:py-1.5 rounded-xl sm:rounded-full transition-all cursor-pointer font-medium flex items-center justify-center gap-1.5 min-w-0',
                hubTab === 'encyclopedic'
                  ? 'bg-editorial-text text-editorial-bg shadow-xs'
                  : 'text-editorial-muted hover:text-editorial-text'
              )}
            >
              <AcademicCapIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Reference</span>
            </button>
            <button
              type="button"
              onClick={() => setHubTab('cinema')}
              className={cn(
                'px-2.5 sm:px-4 py-2 sm:py-1.5 rounded-xl sm:rounded-full transition-all cursor-pointer font-medium flex items-center justify-center gap-1.5 min-w-0',
                hubTab === 'cinema'
                  ? 'bg-editorial-text text-editorial-bg shadow-xs'
                  : 'text-editorial-muted hover:text-editorial-text'
              )}
            >
              <FilmIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Cinema & Media</span>
            </button>
          </div>

          {/* Active Tab Panel */}
          <div className="rounded-xl border border-editorial-border bg-editorial-surface p-4 sm:p-8 min-w-0">
            {hubLoading && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 animate-pulse">
                <div className="h-44 rounded-lg bg-editorial-surface-subtle border border-editorial-border/40" />
                <div className="h-44 rounded-lg bg-editorial-surface-subtle border border-editorial-border/40" />
              </div>
            )}

            {!hubLoading && hubTab === 'gastronomy' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-sans uppercase tracking-widest text-editorial-muted">
                    Living Culinary Biochemistry
                  </span>
                  <h3 className="font-display font-bold text-xl sm:text-2xl text-editorial-text">
                    Fermentation & Heritage Baking Protocols
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {recipes.slice(0, 2).map((recipe) => (
                    <div
                      key={recipe.id}
                      className="p-5 rounded-lg border border-editorial-border/60 bg-editorial-surface-subtle space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs font-sans text-editorial-muted">
                        <span className="font-semibold text-editorial-text">{recipe.category}</span>
                        <span>{recipe.area}</span>
                      </div>
                      <h4 className="font-display font-bold text-lg text-editorial-text">{recipe.name}</h4>
                      <p className="font-serif text-xs text-editorial-muted line-clamp-3 leading-relaxed">
                        {recipe.instructions}
                      </p>
                      <div className="pt-2 border-t border-editorial-border/40">
                        <span className="text-[11px] font-sans font-semibold text-editorial-text block mb-1">
                          Key Ingredients:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {recipe.ingredients.slice(0, 4).map((ing, i) => (
                            <span
                              key={i}
                              className="text-[10px] font-sans bg-editorial-surface px-2 py-0.5 rounded border border-editorial-border text-editorial-muted"
                            >
                              {ing.measure} {ing.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!hubLoading && hubTab === 'clinical' && clinicalInfo && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-sans uppercase tracking-widest text-emerald-500 font-semibold">
                    FDA Drug Labeling Reference
                  </span>
                  <h3 className="font-display font-bold text-xl sm:text-2xl text-editorial-text">
                    Pharmacological Monograph: {clinicalInfo.genericName.toUpperCase()}
                  </h3>
                </div>
                <div className="p-4 rounded-lg bg-editorial-surface-subtle border border-editorial-border/60 space-y-3">
                  <div>
                    <strong className="text-xs font-sans font-semibold text-editorial-text block">
                      Mechanism of Action & Clinical Indications:
                    </strong>
                    <p className="font-serif text-xs sm:text-sm text-editorial-muted leading-relaxed mt-1">
                      {clinicalInfo.mechanismOfAction || clinicalInfo.indications}
                    </p>
                  </div>
                  <div className="p-3 rounded bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-sans">
                    {clinicalInfo.disclaimer}
                  </div>
                </div>
              </div>
            )}

            {!hubLoading && hubTab === 'encyclopedic' && academicSummary && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-sans uppercase tracking-widest text-editorial-muted">
                    Wikimedia Encyclopedic Corpus
                  </span>
                  <h3 className="font-display font-bold text-xl sm:text-2xl text-editorial-text">
                    Historical Discipline: {academicSummary.title}
                  </h3>
                </div>
                <p className="font-serif text-sm sm:text-base text-editorial-muted leading-relaxed">
                  {academicSummary.extract}
                </p>
                <a
                  href={academicSummary.articleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-sans font-semibold uppercase tracking-wider text-accent underline inline-flex items-center gap-1"
                >
                  <span>Read full encyclopedic monograph on Wikipedia</span>
                  <ArrowRightIcon className="h-3 w-3 rtl:rotate-180" />
                </a>
              </div>
            )}

            {!hubLoading && hubTab === 'cinema' && (
              <div className="space-y-6">
                <div>
                  <span className="text-xs font-sans uppercase tracking-widest text-editorial-muted">
                    Jikan Open Media Telemetry
                  </span>
                  <h3 className="font-display font-bold text-lg sm:text-2xl text-editorial-text">
                    Existential Cinema & Cybernetic Narrative Works
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  {mediaItems.slice(0, 2).map((item) => (
                    <div
                      key={item.malId}
                      className="p-4 sm:p-5 rounded-lg border border-editorial-border/60 bg-editorial-surface-subtle space-y-2.5 sm:space-y-3 min-w-0"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-sans text-editorial-muted min-w-0">
                        <span className="font-semibold text-editorial-text truncate">{item.genres.join(' • ')}</span>
                        {item.score && <span className="shrink-0">★ {item.score} / 10</span>}
                      </div>
                      <h4 className="font-display font-bold text-base sm:text-lg text-editorial-text truncate">{item.title}</h4>
                      <p className="font-serif text-xs text-editorial-muted leading-relaxed line-clamp-4 sm:line-clamp-none">
                        {item.synopsis}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Direct In-App PDF Reader Modal */}
      <PdfReaderModal
        ebook={activePdfBook}
        open={readerOpen}
        onOpenChange={setReaderOpen}
      />
    </>
  );
}
