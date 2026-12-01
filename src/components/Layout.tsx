import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
  Bars3Icon,
  MagnifyingGlassIcon,
  FolderIcon,
  XMarkIcon,
  GlobeAltIcon,
  ChevronDownIcon,
  CheckIcon,
  BookmarkIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline';
import type { SearchItem } from '../lib/types';
import { useLanguage } from '../lib/lang-context';
import { useReadingList } from '../lib/reading-list';
import { siteConfig } from '../lib/site';
import { loadArticleCards } from '../lib/content';
import { Button } from './ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from './ui/sheet';
import { ThemeToggle } from './ThemeToggle';
const SearchModal = lazy(() => import('./SearchModal').then((m) => ({ default: m.SearchModal })));
const ReadingListDrawer = lazy(() => import('./ReadingListDrawer').then((m) => ({ default: m.ReadingListDrawer })));
import { AnalyticsTracker } from './AnalyticsTracker';
import { ConsentBanner } from './ConsentBanner';
import { QuestoLogo } from './QuestoLogo';
import { CATEGORIES, getCategoryShortName, getCategoryName, getSubcategoryName, formatTopicName } from '../lib/categories';
import { cn } from '../lib/utils';

export interface LayoutProps {
  tags?: string[];
  searchIndex?: SearchItem[];
}

export function Layout({ tags = [], searchIndex = [] }: LayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerView, setDrawerView] = useState<'main' | 'categories' | 'topics' | 'languages'>('main');
  const [searchOpen, setSearchOpen] = useState(false);
  const [readingListOpen, setReadingListOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [lazySearchIndex, setLazySearchIndex] = useState<SearchItem[]>(searchIndex);
  const [navVisible, setNavVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const lastScrollY = useRef(0);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  const { count: readingListCount } = useReadingList();

  const location = useLocation();
  const { language, t, switchLanguagePath, localePath } = useLanguage();

  useEffect(() => {
    if (searchIndex.length > 0) {
      setLazySearchIndex(searchIndex);
      return;
    }
    if (!searchOpen && !readingListOpen) return;
    let active = true;
    loadArticleCards(language.code).then((cards) => {
      if (!active) return;
      setLazySearchIndex(
        cards.map((a) => ({
          slug: a.slug,
          title: a.title,
          excerpt: a.excerpt,
          date: a.date,
          tags: a.tags,
          category: a.category,
          subcategory: a.subcategory,
          author: a.author,
        }))
      );
    });
    return () => {
      active = false;
    };
  }, [searchOpen, readingListOpen, searchIndex, language.code]);

  const currentPath = location.pathname;

  // Global keyboard shortcut for search (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Smart Auto-Hiding Navbar on scroll down / Reveal on minor scroll up
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      const currentScrollY = Math.max(0, window.scrollY);

      if (!ticking) {
        window.requestAnimationFrame(() => {
          // At the top of the page, navbar is always visible
          if (currentScrollY <= 20) {
            setNavVisible(true);
            setIsScrolled(false);
          } else {
            setIsScrolled(true);
            const delta = currentScrollY - lastScrollY.current;

            // Scroll down: hide navbar when scrolling down past initial threshold
            if (delta > 8 && currentScrollY > 70) {
              setNavVisible(false);
              setLangDropdownOpen(false);
            }
            // Scroll up: reveal navbar immediately on minor upward scroll (delta < -5)
            else if (delta < -5) {
              setNavVisible(true);
            }
          }

          lastScrollY.current = currentScrollY;
          setShowScrollTop(currentScrollY > 400);
          ticking = false;
        });

        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close language dropdown on outside click or route change
  useEffect(() => {
    setLangDropdownOpen(false);
  }, [currentPath]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangDropdownOpen(false);
      }
    };

    if (langDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [langDropdownOpen]);

  // Poll /version.json in production so stale tabs auto-reload on new deploys
  useEffect(() => {
    if (!import.meta.env.PROD || typeof window === 'undefined') return;

    let initialVersion: string | null = null;
    let cancelled = false;

    const checkVersion = async () => {
      if (cancelled || !navigator.onLine) return;
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as { version?: string };
        if (!data?.version) return;

        if (!initialVersion) {
          initialVersion = data.version;
          return;
        }

        if (data.version !== initialVersion) {
          try {
            if (sessionStorage.getItem('questo_reloaded_version') === data.version) return;
            sessionStorage.setItem('questo_reloaded_version', data.version);
          } catch {
            // Ignore storage errors
          }
          window.location.reload();
        }
      } catch {
        // Ignore transient network errors
      }
    };

    checkVersion();
    const intervalId = window.setInterval(checkVersion, 60_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        checkVersion();
      }
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-editorial-bg text-editorial-text selection:bg-editorial-text selection:text-editorial-bg">
      {/* GoatCounter SPA Analytics Tracker for Route Transitions */}
      <AnalyticsTracker />

      {/* Accessible Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-editorial-text focus:text-editorial-bg focus:rounded-sm focus:outline-none focus:ring-2 focus:ring-accent"
      >
        {t.skipToContent}
      </a>

      {/* Editorial Top Bar with Smart Auto-Hide on Scroll Down & Reveal on Minor Scroll Up */}
      <header
        className={cn(
          'fixed top-0 start-0 end-0 z-40 py-3 sm:py-3.5 px-4 sm:px-6 lg:px-12 transition-all duration-300 ease-in-out border-b',
          navVisible
            ? 'translate-y-0 opacity-100'
            : '-translate-y-full opacity-0 pointer-events-none',
          isScrolled
            ? 'bg-editorial-bg/95 backdrop-blur-md border-editorial-border shadow-xs'
            : 'bg-editorial-bg border-editorial-border'
        )}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4 w-full min-w-0">
          {/* Brand Logo: 'The Discovery Q' + UESTO = QUESTO */}
          <Link
            to={localePath('/')}
            className="shrink-0 me-2 sm:me-4 transition-opacity hover:opacity-85 flex items-center py-0.5"
            title="Questo Magazine — Home"
            aria-label="Questo Magazine Home"
          >
            <QuestoLogo textClassName="text-base sm:text-lg font-bold tracking-tight" />
          </Link>

          {/* Top navigation links & icons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 md:gap-3 shrink-0">
            {/* Desktop Navigation Links - visible on large screens */}
            <nav className="hidden lg:flex items-center gap-4 xl:gap-6 text-xs uppercase font-sans font-medium tracking-wider text-editorial-muted me-2 xl:me-3">
              <Link to={localePath('/')} className="hover:text-editorial-text transition-colors">
                {t.home}
              </Link>
              <Link
                to={localePath('/markets')}
                className="hover:text-editorial-text transition-colors flex items-center gap-1.5 text-editorial-text font-semibold"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>{t.markets || 'Markets'}</span>
              </Link>
              <Link to={localePath('/articles')} className="hover:text-editorial-text transition-colors">
                {t.articles}
              </Link>
              <Link to={localePath('/ebooks')} className="hover:text-editorial-text transition-colors">
                {t.ebooks || 'E-Books'}
              </Link>
              <Link to={localePath('/categories')} className="hover:text-editorial-text transition-colors">
                {t.categories || 'Categories'}
              </Link>
              <Link to={localePath('/tools')} className="hover:text-editorial-text transition-colors">
                {t.tools || 'Tools'}
              </Link>
            </nav>

            {/* Compact Editorial Search Capsule Button */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="group flex items-center justify-center sm:justify-between gap-2 px-0 sm:px-3.5 h-9 w-9 sm:w-40 md:w-44 lg:w-64 sm:h-10 rounded-full bg-editorial-surface border border-editorial-border hover:border-editorial-text text-editorial-muted hover:text-editorial-text transition-all cursor-pointer shadow-2xs shrink-0"
              aria-label={t.search}
              title={t.searchPlaceholder || 'Search articles...'}
            >
              <div className="flex items-center gap-2 truncate">
                <MagnifyingGlassIcon className="h-4 w-4 text-editorial-text shrink-0" />
                <span className="hidden sm:inline font-sans text-xs text-editorial-muted/80 group-hover:text-editorial-text truncate transition-colors">
                  {t.searchPlaceholder || 'Search...'}
                </span>
              </div>
              <kbd className="hidden lg:inline-flex items-center px-2 py-0.5 text-[10px] font-sans font-medium text-editorial-muted bg-editorial-surface-subtle border border-editorial-border rounded-full group-hover:border-editorial-text transition-colors shrink-0">
                ⌘K
              </kbd>
            </button>

            {/* Theme Toggle Button (Desktop/Tablet; inside Drawer on mobile) */}
            <div className="hidden md:inline-flex shrink-0">
              <ThemeToggle />
            </div>

            {/* Reading List Drawer Trigger Button */}
            <button
              type="button"
              onClick={() => setReadingListOpen(true)}
              className="relative inline-flex items-center justify-center gap-1.5 h-9 w-9 sm:w-auto sm:h-10 sm:px-3 rounded-full bg-editorial-surface border border-editorial-border hover:border-editorial-text text-editorial-text transition-all cursor-pointer shadow-2xs shrink-0 font-sans text-xs font-medium"
              title={t.savedReadingList || 'Saved Reading List'}
              aria-label={t.openReadingList || 'Open reading list'}
            >
              <BookmarkIcon className="h-4 w-4 text-editorial-muted group-hover:text-editorial-text" />
              <span className="hidden lg:inline">{t.saved || 'Saved'}</span>
              {readingListCount > 0 && (
                <span className="absolute -top-1 -end-1 sm:static w-4 h-4 rounded-full bg-editorial-text text-editorial-bg text-[10px] font-bold flex items-center justify-center">
                  {readingListCount}
                </span>
              )}
            </button>

            {/* Interactive 1-Click Language Switcher Dropdown (Desktop/Tablet; inside Drawer on mobile) */}
            <div className="relative hidden md:block shrink-0" ref={langDropdownRef}>
              <button
                type="button"
                onClick={() => setLangDropdownOpen((prev) => !prev)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 h-10 min-h-[44px] rounded-full border transition-all text-xs font-sans font-medium cursor-pointer shadow-2xs',
                  langDropdownOpen
                    ? 'border-editorial-text bg-editorial-surface-hover text-editorial-text ring-1 ring-editorial-text/20'
                    : 'border-editorial-border bg-editorial-surface hover:bg-editorial-surface-hover hover:border-editorial-text text-editorial-text'
                )}
                aria-expanded={langDropdownOpen}
                aria-haspopup="true"
                aria-label={`${t.languages}: ${language.name}`}
                title="Change language / زبان تبدیل کریں"
              >
                <GlobeAltIcon className="h-4 w-4 text-editorial-muted group-hover:text-editorial-text shrink-0" />
                <span className="hidden sm:inline font-medium">{language.name}</span>
                <span className="sm:hidden font-sans font-semibold uppercase text-[11px]">{language.code}</span>
                <ChevronDownIcon
                  className={cn(
                    'h-3.5 w-3.5 text-editorial-muted transition-transform duration-200 shrink-0',
                    langDropdownOpen && 'rotate-180 text-editorial-text'
                  )}
                />
              </button>

              {/* Language Dropdown Menu */}
              {langDropdownOpen && (
                <div
                  className="absolute end-0 top-full mt-2 z-50 w-44 rounded-md border border-editorial-border bg-editorial-surface shadow-2xl p-1.5 space-y-0.5 font-sans"
                  role="menu"
                  aria-orientation="vertical"
                >
                  <div className="px-2 py-1 text-[11px] font-semibold text-editorial-muted uppercase tracking-wider border-b border-editorial-border/60 mb-1 flex items-center justify-between">
                    <span>{t.languages}</span>
                    <span className="text-[10px] font-sans font-medium opacity-60">6 locales</span>
                  </div>
                  {siteConfig.languages.map((lang) => {
                    const isCurrent = lang.code === language.code;
                    const targetPath = switchLanguagePath(lang.code, currentPath);

                    return (
                      <Link
                        key={lang.code}
                        to={targetPath}
                        onClick={() => setLangDropdownOpen(false)}
                        className={cn(
                          'flex items-center justify-between px-2.5 py-1.5 rounded-xs text-xs transition-colors cursor-pointer font-medium',
                          isCurrent
                            ? 'bg-editorial-text text-editorial-bg font-semibold shadow-2xs'
                            : 'text-editorial-text hover:bg-editorial-surface-hover'
                        )}
                        role="menuitem"
                        hrefLang={lang.code}
                      >
                        <span>{lang.name}</span>
                        {isCurrent && <CheckIcon className="h-3.5 w-3.5" />}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Menu Trigger - strictly mobile/tablet only (hidden on lg and above) */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDrawerView('main');
                setDrawerOpen(true);
              }}
              className="lg:hidden text-xs font-sans font-medium gap-1.5 h-9 w-9 sm:w-auto sm:h-10 sm:px-3.5 p-0 rounded-full border-editorial-border hover:border-editorial-text cursor-pointer shrink-0"
              aria-label={t.menu}
            >
              <Bars3Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{t.menu}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content Viewport with top padding for fixed navbar */}
      <main
        id="main-content"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-12 pt-20 sm:pt-24 pb-6 sm:pb-10"
      >
        <Outlet />
      </main>

      {/* Editorial Tier-1 Digital Publishing Footer */}
      <footer className="border-t border-editorial-border py-14 px-6 sm:px-10 lg:px-16 mt-auto bg-editorial-surface/40 font-sans">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* 4-Column Directory Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Col 1: Brand & Mission */}
            <div className="lg:col-span-3 space-y-4">
              <Link to={localePath('/')} className="block group" aria-label="Questo Magazine Home">
                <QuestoLogo textClassName="text-xl font-bold tracking-tight" showSubtitle />
              </Link>
              <p className="font-serif text-sm text-editorial-muted leading-relaxed max-w-sm">
                {t.footerMission || 'An international journal investigating brutalist permanence, Swiss typographic systems, tactile material craft, and zero-runtime digital architectures.'}
              </p>
              <div className="pt-2 flex items-center gap-2 text-xs text-editorial-muted">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-medium text-editorial-text">{t.globalEdition || 'Global Edition • ISSN 2974-8831'}</span>
              </div>
            </div>

            {/* Col 2: Editorial Disciplines */}
            <div className="lg:col-span-3 space-y-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-editorial-text block">
                {t.disciplines || 'Disciplines'}
              </span>
              <ul className="space-y-2 text-xs font-medium text-editorial-muted">
                <li>
                  <Link to={localePath('/categories/architecture-and-space')} className="hover:text-editorial-text transition-colors">
                    {getCategoryName('architecture-and-space', language.code)}
                  </Link>
                </li>
                <li>
                  <Link to={localePath('/categories/design-and-typography')} className="hover:text-editorial-text transition-colors">
                    {getCategoryName('design-and-typography', language.code)}
                  </Link>
                </li>
                <li>
                  <Link to={localePath('/categories/art-and-culture')} className="hover:text-editorial-text transition-colors">
                    {getCategoryName('art-and-culture', language.code)}
                  </Link>
                </li>
                <li>
                  <Link to={localePath('/categories/engineering-and-technology')} className="hover:text-editorial-text transition-colors">
                    {getCategoryName('engineering-and-technology', language.code)}
                  </Link>
                </li>
                <li>
                  <Link to={localePath('/markets')} className="hover:text-editorial-text transition-colors flex items-center gap-1.5 text-editorial-text font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{t.globalMarketIntelligence || 'Global Market Intelligence'}</span>
                  </Link>
                </li>
                <li className="pt-1">
                  <Link to={localePath('/categories')} className="text-accent hover:underline flex items-center gap-1 font-semibold">
                    <span>{t.allCategoriesAtoZ || 'All Categories (A–Z)'}</span>
                    <ArrowRightIcon className="h-3 w-3 rtl:rotate-180" />
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: The Magazine */}
            <div className="lg:col-span-2 space-y-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-editorial-text block">
                {t.theJournal || 'The Journal'}
              </span>
              <ul className="space-y-2 text-xs font-medium text-editorial-muted">
                <li>
                  <Link to={localePath('/ebooks')} className="hover:text-editorial-text transition-colors flex items-center gap-1.5">
                    <span>{t.ebooks || 'Public Domain E-Books'}</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-bold uppercase">PDF</span>
                  </Link>
                </li>
                <li>
                  <Link to={localePath('/tools')} className="hover:text-editorial-text transition-colors">
                    {t.interactiveUtilities || 'Interactive Utilities Suite'}
                  </Link>
                </li>
                <li>
                  <Link to={localePath('/about')} className="hover:text-editorial-text transition-colors">
                    {t.aboutManifesto || 'About & Manifesto'}
                  </Link>
                </li>
                <li>
                  <Link to={localePath('/about#masthead')} className="hover:text-editorial-text transition-colors">
                    {t.theMasthead || 'The Masthead'}
                  </Link>
                </li>
                <li>
                  <Link to={localePath('/contact')} className="hover:text-editorial-text transition-colors">
                    {t.pitchMonograph || 'Pitch a Monograph'}
                  </Link>
                </li>
                <li>
                  <Link to={localePath('/terms')} className="hover:text-editorial-text transition-colors">
                    {t.termsOfService || 'Terms of Service'}
                  </Link>
                </li>
                <li>
                  <Link to={localePath('/editorial-policy')} className="hover:text-editorial-text transition-colors">
                    Editorial Standards & Policy
                  </Link>
                </li>
                <li>
                  <Link to={localePath('/disclaimer')} className="hover:text-editorial-text transition-colors">
                    Legal & Health Disclaimers
                  </Link>
                </li>
                <li>
                  <Link to={localePath('/privacy')} className="hover:text-editorial-text transition-colors">
                    {t.privacyDisclosures || 'Privacy Disclosures'}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 4: Syndication & Languages */}
            <div className="lg:col-span-4 space-y-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-editorial-text block">
                {t.syndicationAndLocales || 'Syndication & Locales'}
              </span>
              <div className="flex flex-wrap gap-2 text-xs font-medium pb-2">
                <a
                  href="/feed.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-full border border-editorial-border bg-editorial-surface hover:border-editorial-text text-editorial-text transition-colors"
                >
                  RSS 2.0
                </a>
                <a
                  href="/atom.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-full border border-editorial-border bg-editorial-surface hover:border-editorial-text text-editorial-text transition-colors"
                >
                  Atom 1.0
                </a>
              </div>

              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] uppercase tracking-wider text-editorial-muted font-medium block">
                  {language.code === 'ur' ? `${t.languages} (6 ایڈیشنز):` : language.code === 'ar' ? `${t.languages} (6 إصدارات):` : `${t.languages} (6 editions):`}
                </span>
                <nav
                  aria-label="Footer language navigation"
                  className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium"
                >
                  {siteConfig.languages.map((lang) => {
                    const targetPath = switchLanguagePath(lang.code, currentPath);
                    const isCurrent = lang.code === language.code;

                    return (
                      <Link
                        key={lang.code}
                        to={targetPath}
                        className={`transition-colors py-0.5 whitespace-nowrap ${
                          isCurrent
                            ? 'text-accent font-semibold underline underline-offset-4'
                            : 'text-editorial-muted hover:text-editorial-text'
                        }`}
                        aria-current={isCurrent ? 'true' : undefined}
                        hrefLang={lang.code}
                      >
                        {lang.name}
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </div>
          </div>

          {/* Bottom Legal & Regulatory Compliance Row */}
          <div className="pt-8 pb-6 sm:pb-0 pe-14 sm:pe-0 border-t border-editorial-border/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 text-xs font-sans text-editorial-muted">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-4">
              <span>&copy; 2026 {siteConfig.name} Publishing Group. {t.allRightsReserved || 'All rights reserved.'}</span>
              <span className="hidden sm:inline">•</span>
              <div className="flex items-center gap-3 sm:gap-4">
                <Link
                  to={localePath('/terms')}
                  className="hover:text-editorial-text underline underline-offset-2 transition-colors whitespace-nowrap"
                >
                  {t.termsOfService || 'Terms'}
                </Link>
                <span>•</span>
                <Link
                  to={localePath('/privacy')}
                  className="hover:text-editorial-text underline underline-offset-2 transition-colors whitespace-nowrap"
                >
                  {t.privacyDisclosures || 'Privacy'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Drawer Navigation - Compact Drill-Down Views (Main -> Categories / Topics / Languages) */}
      <Sheet
        open={drawerOpen}
        onOpenChange={(open) => {
          setDrawerOpen(open);
          if (!open) setDrawerView('main');
        }}
      >
        <SheetContent
          side="inlineEnd"
          hideDefaultClose={true}
          className="w-full sm:max-w-md h-full flex flex-col p-0 overflow-hidden bg-editorial-surface border-editorial-border shadow-2xl"
        >
          {/* Accessible Dialog Title & Description */}
          <SheetHeader className="sr-only">
            <SheetTitle>{siteConfig.name} Magazine</SheetTitle>
            <SheetDescription>
              Main navigation, categories, topics, and language selection
            </SheetDescription>
          </SheetHeader>

          {/* Sticky Responsive Drawer Header with Drill-Down Back Button */}
          <div className="sticky top-0 z-20 flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-editorial-border bg-editorial-surface/95 backdrop-blur-xs">
            {drawerView === 'main' ? (
              <QuestoLogo textClassName="text-lg font-bold tracking-tight" />
            ) : (
              <button
                type="button"
                onClick={() => setDrawerView('main')}
                className="inline-flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-wider text-editorial-text hover:text-accent transition-colors cursor-pointer py-1.5"
              >
                <ArrowLeftIcon className="h-4 w-4 rtl:rotate-180" />
                <span>
                  {drawerView === 'categories'
                    ? t.categories || 'Categories'
                    : drawerView === 'topics'
                    ? t.topics || 'Topics & Genres'
                    : t.languages || 'Languages'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-sm p-2 text-editorial-muted hover:text-editorial-text hover:bg-editorial-surface-hover transition-colors cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label={t.close || 'Close navigation menu'}
            >
              <XMarkIcon className="h-5 w-5 text-editorial-text" />
            </button>
          </div>

          {/* Scrollable Drawer Body */}
          <div className="flex-1 overflow-y-auto custom-scrollbar overscroll-contain px-5 sm:px-6 py-4 space-y-5">
            {drawerView === 'main' && (
              <>
                {/* Primary Navigation Links */}
                <nav className="flex flex-col space-y-2.5">
                  <Link
                    to={localePath('/')}
                    onClick={() => setDrawerOpen(false)}
                    className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight hover:text-accent transition-colors py-0.5"
                  >
                    {t.home}
                  </Link>
                  <Link
                    to={localePath('/markets')}
                    onClick={() => setDrawerOpen(false)}
                    className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight hover:text-accent transition-colors flex items-center justify-between py-0.5"
                  >
                    <span>{t.markets || 'Markets'}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 uppercase tracking-widest font-bold">
                      {language.code === 'ur' ? 'لائیو فیڈ' : language.code === 'ar' ? 'بث حي' : 'Live Feed'}
                    </span>
                  </Link>
                  <Link
                    to={localePath('/articles')}
                    onClick={() => setDrawerOpen(false)}
                    className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight hover:text-accent transition-colors py-0.5"
                  >
                    {t.articles}
                  </Link>
                  <Link
                    to={localePath('/ebooks')}
                    onClick={() => setDrawerOpen(false)}
                    className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight hover:text-accent transition-colors flex items-center justify-between py-0.5"
                  >
                    <span>{t.ebooks || 'E-Books'}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 uppercase tracking-widest font-bold">
                      PDF
                    </span>
                  </Link>
                  <Link
                    to={localePath('/tools')}
                    onClick={() => setDrawerOpen(false)}
                    className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight hover:text-accent transition-colors flex items-center justify-between py-0.5"
                  >
                    <span>{t.tools || 'Tools'}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-editorial-text/10 text-editorial-text border border-editorial-border uppercase tracking-widest font-bold">
                      {language.code === 'ur' ? 'مفت' : language.code === 'ar' ? 'مجاني' : 'Zero Cost'}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      setReadingListOpen(true);
                    }}
                    className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight hover:text-accent transition-colors text-start flex items-center justify-between cursor-pointer py-0.5"
                  >
                    <span>{t.savedReadingList || 'Reading List'}</span>
                    {readingListCount > 0 && (
                      <span className="text-xs font-sans px-2 py-0.5 rounded-full bg-editorial-text text-editorial-bg font-bold">
                        {readingListCount}
                      </span>
                    )}
                  </button>
                </nav>

                {/* Drill-Down Section Triggers (No long scroll!) */}
                <div className="pt-3 border-t border-editorial-border space-y-2 font-sans">
                  <button
                    type="button"
                    onClick={() => setDrawerView('categories')}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-editorial-border bg-editorial-surface-subtle hover:border-editorial-text transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-editorial-text">
                      <FolderIcon className="h-4 w-4 text-editorial-muted" />
                      <span>{t.categories || 'Categories'}</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-editorial-muted">
                      <span>{CATEGORIES.length}</span>
                      <ChevronRightIcon className="h-4 w-4 rtl:rotate-180" />
                    </span>
                  </button>

                  {tags.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setDrawerView('topics')}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-editorial-border bg-editorial-surface-subtle hover:border-editorial-text transition-colors cursor-pointer"
                    >
                      <span className="text-xs font-semibold uppercase tracking-wider text-editorial-text">
                        {t.topics || 'Topics & Genres'}
                      </span>
                      <span className="flex items-center gap-1.5 text-xs text-editorial-muted">
                        <span>{tags.length}</span>
                        <ChevronRightIcon className="h-4 w-4 rtl:rotate-180" />
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setDrawerView('languages')}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-editorial-border bg-editorial-surface-subtle hover:border-editorial-text transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-editorial-text">
                      <GlobeAltIcon className="h-4 w-4 text-editorial-muted" />
                      <span>{t.languages || 'Language'}</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-editorial-muted">
                      <span>{language.name}</span>
                      <ChevronRightIcon className="h-4 w-4 rtl:rotate-180" />
                    </span>
                  </button>
                </div>

                {/* Compact Theme Toggle Row */}
                <div className="flex items-center justify-between px-3.5 py-2 rounded-lg border border-editorial-border bg-editorial-surface font-sans">
                  <span className="text-xs font-semibold uppercase tracking-wider text-editorial-muted">
                    {t.theme || 'Theme'}
                  </span>
                  <ThemeToggle showLabel={true} />
                </div>

                {/* Compact Institutional Pages */}
                <div className="pt-3 pb-4 border-t border-editorial-border font-sans space-y-2">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-editorial-muted">
                    <Link to={localePath('/about')} onClick={() => setDrawerOpen(false)} className="hover:text-editorial-text">
                      {t.aboutManifesto || 'About'}
                    </Link>
                    <Link to={localePath('/contact')} onClick={() => setDrawerOpen(false)} className="hover:text-editorial-text">
                      {t.pitchMonograph || 'Contact'}
                    </Link>
                    <Link to={localePath('/terms')} onClick={() => setDrawerOpen(false)} className="hover:text-editorial-text">
                      {t.termsOfService || 'Terms'}
                    </Link>
                    <Link to={localePath('/privacy')} onClick={() => setDrawerOpen(false)} className="hover:text-editorial-text">
                      {t.privacyDisclosures || 'Privacy'}
                    </Link>
                  </div>
                </div>
              </>
            )}

            {drawerView === 'categories' && (
              <div className="space-y-3 font-sans pb-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-editorial-muted">
                    All {CATEGORIES.length} Disciplines
                  </span>
                  <Link
                    to={localePath('/categories')}
                    onClick={() => setDrawerOpen(false)}
                    className="text-xs font-medium text-accent hover:underline flex items-center gap-1"
                  >
                    <span>{t.allCategoriesAtoZ || 'View A–Z'}</span>
                    <ArrowRightIcon className="h-3 w-3 rtl:rotate-180" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {CATEGORIES.map((cat) => (
                    <div
                      key={cat.id}
                      className="p-3 rounded-lg border border-editorial-border/70 bg-editorial-surface-subtle space-y-2"
                    >
                      <Link
                        to={localePath(`/articles?category=${cat.id}`)}
                        onClick={() => setDrawerOpen(false)}
                        className="group flex items-center justify-between transition-colors"
                      >
                        <span className="font-sans font-bold text-sm text-editorial-text group-hover:text-accent transition-colors">
                          {getCategoryShortName(cat.id, language.code)}
                        </span>
                        <ArrowRightIcon className="h-3.5 w-3.5 text-editorial-muted group-hover:text-editorial-text rtl:rotate-180" />
                      </Link>
                      <div className="flex flex-wrap gap-1.5">
                        {cat.subcategories.map((sub) => (
                          <Link
                            key={sub.id}
                            to={localePath(`/articles?category=${cat.id}&subcategory=${sub.id}`)}
                            onClick={() => setDrawerOpen(false)}
                            className="px-2.5 py-0.5 text-[11px] rounded-full bg-editorial-surface border border-editorial-border/60 text-editorial-muted hover:text-editorial-text hover:border-editorial-text transition-colors font-medium"
                          >
                            {getSubcategoryName(sub.id, language.code)}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {drawerView === 'topics' && (
              <div className="space-y-3 font-sans pb-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-editorial-muted">
                    {t.topics || 'Topics & Genres'}
                  </span>
                  <Link
                    to={localePath('/articles')}
                    onClick={() => setDrawerOpen(false)}
                    className="text-xs font-medium text-editorial-muted hover:text-editorial-text underline"
                  >
                    All Articles
                  </Link>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <Link
                      key={tag}
                      to={localePath(`/tags/${tag}`)}
                      onClick={() => setDrawerOpen(false)}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-editorial-surface border border-editorial-border/70 hover:border-editorial-text text-editorial-text transition-colors"
                    >
                      {formatTopicName(tag)}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {drawerView === 'languages' && (
              <div className="space-y-3 font-sans pb-6">
                <span className="text-xs font-semibold uppercase tracking-wider text-editorial-muted block">
                  {t.languages || 'Select Language'}
                </span>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  {siteConfig.languages.map((lang) => {
                    const targetPath = switchLanguagePath(lang.code, currentPath);
                    const isCurrent = lang.code === language.code;

                    return (
                      <Link
                        key={lang.code}
                        to={targetPath}
                        onClick={() => setDrawerOpen(false)}
                        className={`px-3.5 py-2.5 rounded-lg border transition-colors flex items-center justify-between font-medium ${
                          isCurrent
                            ? 'border-editorial-text text-editorial-text font-semibold bg-editorial-surface-hover shadow-xs'
                            : 'border-editorial-border text-editorial-muted hover:text-editorial-text hover:border-editorial-text bg-editorial-surface-subtle'
                        }`}
                        aria-current={isCurrent ? 'true' : undefined}
                        hrefLang={lang.code}
                      >
                        <span>{lang.name}</span>
                        {isCurrent && <CheckIcon className="h-4 w-4 text-editorial-text" />}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Global Advanced Search Modal */}
      {searchOpen && (
        <Suspense fallback={null}>
          <SearchModal
            open={searchOpen}
            onOpenChange={setSearchOpen}
            items={lazySearchIndex}
            tags={tags}
          />
        </Suspense>
      )}

      {/* Global Offline Reading List Drawer */}
      {readingListOpen && (
        <Suspense fallback={null}>
          <ReadingListDrawer
            open={readingListOpen}
            onOpenChange={setReadingListOpen}
            searchIndex={lazySearchIndex}
          />
        </Suspense>
      )}

      {/* Scroll to Top Button - bottom right, visible only after scrolling down */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll to top"
        className={`fixed bottom-6 end-6 z-50 h-11 w-11 rounded-full bg-editorial-text text-editorial-bg shadow-lg flex items-center justify-center transition-all duration-300 cursor-pointer hover:scale-110 active:scale-95 ${
          showScrollTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <ChevronUpIcon className="h-5 w-5" />
      </button>

      <ConsentBanner />
    </div>
  );
}
