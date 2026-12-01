import { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { useLoaderData, Link } from 'react-router-dom';
import { DocumentTextIcon, ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import type { ArticleData } from '../lib/types';
import { useLanguage } from '../lib/lang-context';
import { siteConfig } from '../lib/site';
import { formatDate, calculateReadingTime } from '../lib/content';
import { getArticleCategory, CATEGORIES, getCategoryShortName, formatTopicName } from '../lib/categories';
import { Seo } from '../components/Seo';
import { ArticleViewCount } from '../components/ArticleViewCount';
import { FeaturedShowcaseSlider } from '../components/FeaturedShowcaseSlider';
import { MonographOfTheMonth } from '../components/MonographOfTheMonth';
import { EditorialSpotlight } from '../components/EditorialSpotlight';
import { LatestArticlesFeed } from '../components/LatestArticlesFeed';
import { selectLatestFeedArticles } from '../lib/article-selection';
import { MultiCategoryShowcase } from '../components/MultiCategoryShowcase';
import { EditorialMastheadStrip } from '../components/EditorialMastheadStrip';
import { ManifestoBanner } from '../components/ManifestoBanner';
import { EditorialDisciplines } from '../components/EditorialDisciplines';
import { EditorialFaq } from '../components/EditorialFaq';
import { EditorialDispatch } from '../components/EditorialDispatch';
import { EditorialMarquee } from '../components/EditorialMarquee';
import { LazyImage } from '../components/LazyImage';
import { QuestoLogo } from '../components/QuestoLogo';

interface HomeLoaderData {
  articles: ArticleData[];
  pathname: string;
}

interface EditorialSections {
  sliderArticles: ArticleData[];
  heroArticle?: ArticleData;
  secondaryArticles: ArticleData[];
}

function pickEditorialSections(allArticles: ArticleData[], randomize = false): EditorialSections {
  if (allArticles.length === 0) {
    return { sliderArticles: [], heroArticle: undefined, secondaryArticles: [] };
  }

  let pool = allArticles.filter((a) => Boolean(a.image));
  if (randomize) {
    pool = [...pool].sort(() => Math.random() - 0.5);
  }

  // 1. Interleave all image-backed articles by category (round-robin) for the Top Hero Slider
  const byCategory = new Map<string, ArticleData[]>();
  for (const art of pool) {
    const { category } = getArticleCategory(art);
    const list = byCategory.get(category.id) || [];
    list.push(art);
    byCategory.set(category.id, list);
  }
  const slider: ArticleData[] = [];
  const buckets = [...byCategory.values()];
  let added = true;
  while (added) {
    added = false;
    for (const bucket of buckets) {
      const next = bucket.shift();
      if (next) {
        slider.push(next);
        added = true;
      }
    }
  }

  // 2. Remaining pool excluding the first 5 slider articles for hero & secondary diversity
  const leadSliderSlugs = new Set(slider.slice(0, 5).map((s) => s.slug));
  const nonSliderPool = pool.filter((a) => !leadSliderSlugs.has(a.slug));

  // 3. Pick Monograph of the Month (Hero)
  const hero = nonSliderPool[0] || allArticles[0];
  const remainingAfterHero = nonSliderPool.slice(1);

  // 4. Pick 4 Secondary stories ensuring category diversity
  const secondary: ArticleData[] = [];
  const secCats = new Set<string>();
  if (hero) {
    const { category } = getArticleCategory(hero);
    secCats.add(category.id);
  }

  for (const art of remainingAfterHero) {
    const { category } = getArticleCategory(art);
    if (!secCats.has(category.id)) {
      secCats.add(category.id);
      secondary.push(art);
      if (secondary.length >= 4) break;
    }
  }

  if (secondary.length < 4) {
    for (const art of remainingAfterHero) {
      if (!secondary.some((s) => s.slug === art.slug)) {
        secondary.push(art);
        if (secondary.length >= 4) break;
      }
    }
  }

  return {
    sliderArticles: slider,
    heroArticle: hero,
    secondaryArticles: secondary,
  };
}

export function Home() {
  const loaderData = (useLoaderData() as HomeLoaderData) || {};
  const articles = loaderData.articles || [];
  const pathname = loaderData.pathname || '/';
  const { language, t, localePath } = useLanguage();

  // Deterministic editorial selection for SSG; rotate only on subsequent client navigations (prevents double image fetch on mount)
  const initialSections = useMemo<EditorialSections>(
    () => pickEditorialSections(articles, false),
    [articles]
  );
  const [sections, setSections] = useState<EditorialSections>(initialSections);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      setSections(initialSections);
      return;
    }
    setSections(pickEditorialSections(articles, true));
  }, [articles, initialSections, pathname, language.code]);

  const browseScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollBrowseLeft, setCanScrollBrowseLeft] = useState(false);
  const [canScrollBrowseRight, setCanScrollBrowseRight] = useState(true);

  const checkBrowseScroll = useCallback(() => {
    const el = browseScrollRef.current;
    if (!el) return;
    setCanScrollBrowseLeft(el.scrollLeft > 4);
    setCanScrollBrowseRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  const scrollBrowse = (direction: 'left' | 'right') => {
    const el = browseScrollRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === 'left' ? -260 : 260,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    checkBrowseScroll();
    let rafId = 0;
    const onResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(checkBrowseScroll);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [checkBrowseScroll]);

  const sliderArticles = sections.sliderArticles.length > 0 ? sections.sliderArticles : articles.slice(0, 4);
  const heroArticle = sections.heroArticle || articles[0];
  const secondaryArticles = sections.secondaryArticles;

  // Deduplicate blogs across Latest Monographs & Dispatches and Curated Articles by Category
  const topUsedSlugs = useMemo(() => {
    const set = new Set<string>();
    sliderArticles.forEach((a) => set.add(a.slug));
    if (heroArticle) set.add(heroArticle.slug);
    secondaryArticles.forEach((a) => set.add(a.slug));
    return set;
  }, [sliderArticles, heroArticle, secondaryArticles]);

  const latestFeedArticles = useMemo(
    () => selectLatestFeedArticles(articles, 4, topUsedSlugs),
    [articles, topUsedSlugs]
  );

  const multiCategoryArticles = useMemo(() => {
    const excluded = new Set(topUsedSlugs);
    latestFeedArticles.forEach((a) => excluded.add(a.slug));
    return articles.filter((a) => !excluded.has(a.slug));
  }, [articles, topUsedSlugs, latestFeedArticles]);

  // Live article counts by category
  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    articles.forEach((art) => {
      const { category } = getArticleCategory(art);
      map.set(category.id, (map.get(category.id) || 0) + 1);
    });
    return map;
  }, [articles]);

  return (
    <div className="space-y-12 sm:space-y-16">
      <Seo
        title={`${siteConfig.name} Magazine — Art & Life`}
        description={siteConfig.description}
        pathname={pathname}
        image={heroArticle?.image}
        type="website"
        keywords={[
          'Questo Magazine',
          'Art & Life',
          'editorial architecture',
          'minimalist design systems',
          'swiss typography',
          'monographs',
          'visual culture',
          'digital craftsmanship',
          'systems architecture',
          'print magazine',
        ]}
      />

      {/* 1. Coordinated Hero Showcase Suite (Masthead + Marquee + Slider + Thin Browse Bar) */}
      <div className="space-y-3 sm:space-y-3.5">
        {/* Top Editorial Metadata Ledger Line */}
        <div className="flex items-center justify-between py-1.5 border-b border-editorial-border text-[10px] sm:text-[11px] font-sans font-medium uppercase tracking-wider text-editorial-muted">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-editorial-text font-semibold">Issue 03 / 2026</span>
            <span className="hidden sm:inline opacity-30">•</span>
            <span className="hidden sm:inline">
              {language.code === 'ur' ? 'موسمِ خزاں پرنٹ مونوگراف' : language.code === 'ar' ? 'مونوغراف الخريف المطبوع' : language.code === 'es' ? 'Monografía Impresa de Otoño' : language.code === 'fr' ? 'Monographie Imprimée d’Automne' : language.code === 'de' ? 'Gedruckte Herbstmonographie' : 'Autumn Print Monograph'}
            </span>
          </div>
          <div className="hidden lg:block text-editorial-muted/80 tracking-widest text-[10px]">
            {language.code === 'ur' ? 'فنِ تعمیر، بصری فن اور فنکشنل ڈیزائن کا بین الاقوامی جریدہ' : language.code === 'ar' ? 'المجلة الدولية للعمارة والفنون والتصميم الوظيفي' : language.code === 'es' ? 'Revista Internacional de Arquitectura, Arte y Diseño Funcional' : language.code === 'fr' ? 'Revue Internationale d’Architecture, d’Art & de Design Fonctionnel' : language.code === 'de' ? 'Internationales Journal für Architektur, Kunst & Funktionales Design' : 'International Journal of Architecture, Art & Functional Design'}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-editorial-text font-semibold">
              {language.code === 'ur' ? 'عالمی ایڈیشن' : language.code === 'ar' ? 'الإصدار الدولي' : language.code === 'es' ? 'Edición Global' : language.code === 'fr' ? 'Édition Mondiale' : language.code === 'de' ? 'Globale Ausgabe' : 'Global Edition'}
            </span>
            <span className="opacity-30">•</span>
            <span>Est. 2024</span>
          </div>
        </div>

        {/* Single-Line Proportional QUESTO Masthead Row */}
        <div className="border-b-2 border-editorial-text py-2 sm:py-2.5 flex items-center justify-between gap-4">
          <Link
            to={localePath('/articles?category=art-and-culture')}
            className="block group"
            title="Questo Magazine — Art & Life"
            aria-label="Questo Magazine"
          >
            <h1 className="sr-only">Questo Magazine</h1>
            <QuestoLogo
              textClassName="text-5xl sm:text-6xl md:text-7xl lg:text-[5.25rem] xl:text-[6rem] font-bold tracking-tight"
              className="items-center"
            />
          </Link>

          <div className="text-end flex items-center gap-2 text-xs sm:text-sm font-sans text-editorial-muted font-medium">
            <span className="font-bold text-editorial-text">Art &amp; Life</span>
          </div>
        </div>

        {/* 2. Refined Theme-Integrated Infinite Marquee */}
        <EditorialMarquee articles={articles} />

        {/* 3. Awwwards Featured Showcase Slider */}
        <FeaturedShowcaseSlider articles={sliderArticles} />

        {/* 3b. Responsive Browse Disciplines Bar with Left/Right Scroll Arrows */}
        <div className="relative flex items-center gap-2 py-2 border-b border-editorial-border text-xs font-sans">
          <div className="flex items-center gap-1.5 text-editorial-text font-bold text-xs shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-editorial-text" />
            <span>{t.browse || 'Browse'}:</span>
          </div>

          <div className="relative flex-1 min-w-0 flex items-center">
            <button
              type="button"
              onClick={() => scrollBrowse('left')}
              disabled={!canScrollBrowseLeft}
              aria-label="Scroll categories left"
              className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 h-6 w-6 rounded-full border border-editorial-border bg-editorial-surface text-editorial-text shadow-sm flex items-center justify-center transition-all cursor-pointer hover:bg-editorial-surface-hover hover:border-editorial-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-editorial-text ${
                !canScrollBrowseLeft ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <ChevronLeftIcon className="h-3.5 w-3.5 shrink-0 stroke-[2.2]" />
            </button>

            <div
              ref={browseScrollRef}
              onScroll={checkBrowseScroll}
              className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth ps-1 pe-8 w-full"
            >
              {CATEGORIES.map((cat) => {
                const count = categoryCounts.get(cat.id) || 0;
                return (
                  <Link
                    key={cat.id}
                    to={localePath(`/articles?category=${cat.id}`)}
                    className="px-3.5 py-1 rounded-full border border-editorial-border bg-editorial-surface hover:border-editorial-text hover:bg-editorial-text hover:text-editorial-bg text-editorial-text font-medium text-xs transition-all shrink-0 flex items-center gap-1.5 shadow-2xs group/pill"
                  >
                    <span>{getCategoryShortName(cat.id, language.code)}</span>
                    {count > 0 && (
                      <span className="text-[10px] opacity-60 group-hover/pill:opacity-90 font-sans font-medium">
                        ({count})
                      </span>
                    )}
                    <ArrowRightIcon className="h-2.5 w-2.5 rtl:rotate-180 opacity-50 group-hover/pill:translate-x-0.5 rtl:group-hover/pill:-translate-x-0.5 transition-transform" />
                  </Link>
                );
              })}
              <Link
                to={localePath('/categories')}
                className="px-3.5 py-1 rounded-full text-editorial-muted hover:text-editorial-text hover:bg-editorial-surface-hover border border-editorial-border hover:border-editorial-text shrink-0 text-xs font-medium transition-all flex items-center gap-1.5 whitespace-nowrap group"
              >
                <span>{t.allCategoriesAtoZ || (language.code === 'ur' ? 'تمام زمرہ جات (الف تا ے)' : language.code === 'ar' ? 'جميع التصنيفات (أ - ي)' : 'All Categories (A–Z)')}</span>
                <ArrowRightIcon className="h-3 w-3 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </Link>
            </div>

            <button
              type="button"
              onClick={() => scrollBrowse('right')}
              disabled={!canScrollBrowseRight}
              aria-label="Scroll categories right"
              className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 h-6 w-6 rounded-full border border-editorial-border bg-editorial-surface text-editorial-text shadow-sm flex items-center justify-center transition-all cursor-pointer hover:bg-editorial-surface-hover hover:border-editorial-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-editorial-text ${
                !canScrollBrowseRight ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 stroke-[2.2]" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Monograph of the Month Editorial Feature */}
      {heroArticle && <MonographOfTheMonth article={heroArticle} />}

      {/* 5. Secondary Multi-Column Editorial Section */}
      <section className="pt-6 border-t border-editorial-border">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Main Column: Secondary Stories with artwork thumbnails */}
          <div className="lg:col-span-8 divide-y divide-editorial-border">
            {secondaryArticles.slice(0, 4).map((article) => {
              const formattedDate = formatDate(article.date, language.code);
              const readingTime = calculateReadingTime(article, t.minRead);
              const { category } = getArticleCategory(article);

              return (
                <article
                  key={article.slug}
                  className="py-6 sm:py-8 group flex flex-col sm:flex-row gap-6 items-start"
                >
                  {/* Thumbnail Artwork with Badges */}
                  {article.image && (
                    <Link
                      to={localePath(`/articles/${article.slug}`)}
                      className="shrink-0 w-full sm:w-48 h-48 sm:h-36 overflow-hidden rounded-lg border border-editorial-border bg-editorial-surface block relative shadow-xs group/img"
                    >
                      <LazyImage
                        src={article.image}
                        alt={article.imageAlt || article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                      {/* Floating Category Tag */}
                      <span className="absolute top-2 start-2 z-10 px-2.5 py-0.5 text-[10px] font-sans font-medium bg-black/80 backdrop-blur-md text-white rounded-full border border-white/20 shadow-xs">
                        {getCategoryShortName(category.id, language.code)}
                      </span>
                    </Link>
                  )}

                  {/* Article Details */}
                  <div className="flex-1 min-w-0 w-full space-y-2">
                    <h3 className="font-display font-bold text-xl sm:text-2xl text-editorial-text group-hover:text-accent transition-colors tracking-tight truncate">
                      <Link to={localePath(`/articles/${article.slug}`)}>
                        {article.title}
                      </Link>
                    </h3>

                    <p className="font-serif text-editorial-muted text-sm sm:text-base leading-relaxed line-clamp-2">
                      {article.excerpt}
                    </p>

                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-sans text-editorial-muted">
                      <div className="flex items-center gap-x-2 min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className="w-4 h-4 rounded-full bg-editorial-surface-subtle border border-editorial-border flex items-center justify-center text-[9px] font-bold text-editorial-text shrink-0">
                            {article.author.charAt(0)}
                          </div>
                          <span className="text-editorial-text font-medium truncate">{article.author}</span>
                        </div>
                        <span className="shrink-0">•</span>
                        <span className="whitespace-nowrap shrink-0">{formattedDate}</span>
                        <span className="shrink-0">•</span>
                        <span className="whitespace-nowrap shrink-0">{readingTime}</span>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <ArticleViewCount path={`/articles/${article.slug}`} slug={article.slug} compact />
                        {article.tags && article.tags.length > 0 && (
                          <Link to={localePath(`/tags/${article.tags[0]}`)} className="shrink-0">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-sans font-medium bg-editorial-surface-subtle border border-editorial-border/70 text-editorial-text/80 hover:text-editorial-text hover:border-editorial-text transition-all whitespace-nowrap">
                              {formatTopicName(article.tags[0])}
                            </span>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* View All Articles Link */}
            <div className="pt-6">
              <Link
                to={localePath('/articles')}
                className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-widest text-accent hover:underline font-semibold group"
              >
                <span>{t.allArticles} ({articles.length})</span>
                <ArrowRightIcon className="h-3.5 w-3.5 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* Side Column: Print Magazine Issue Box */}
          <aside className="lg:col-span-4 border-t lg:border-t-0 ltr:lg:border-l rtl:lg:border-r border-editorial-border pt-6 lg:pt-0 ltr:lg:pl-8 rtl:lg:pr-8 space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-sans uppercase tracking-widest text-editorial-muted block font-medium">
                {t.printMagazine}
              </span>
              <div className="font-display font-bold text-3xl sm:text-4xl text-editorial-text tracking-tight">
                {t.issueNumber}
              </div>
            </div>

            {/* Stylized Magazine Cover Card - Clickable Hyperlink & Compact on Mobile */}
            <Link
              to={localePath('/articles?category=art-and-culture')}
              className="relative rounded-xl border border-editorial-border bg-neutral-950 text-white overflow-hidden p-5 sm:p-6 aspect-[16/10] sm:aspect-[4/5] flex flex-col justify-between shadow-lg group hover:border-editorial-text transition-all block cursor-pointer"
              title="Explore Questo Magazine Issue 03"
            >
              <div className="absolute inset-0">
                <LazyImage
                  src="https://images.unsplash.com/photo-1544928147-79a2dbc1f389?auto=format&fit=crop&w=900&q=85"
                  alt="Questo Magazine Issue 03 Cover Art"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/35 pointer-events-none" />
              </div>

              <div className="relative z-10 flex justify-between items-start">
                <span className="font-sans font-medium text-xs bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 text-white shadow-xs">
                  {language.code === 'ur' ? 'شمارہ 03' : language.code === 'ar' ? 'العدد 03' : 'Issue 03'}
                </span>
                <span className="font-sans font-medium text-xs text-white/90 bg-black/50 px-2.5 py-1 rounded-full backdrop-blur-md border border-white/10 shadow-xs flex items-center gap-1 group-hover:bg-white group-hover:text-neutral-950 transition-all">
                  <span>{language.code === 'ur' ? 'خزاں 2026' : language.code === 'ar' ? 'خريف 2026' : language.code === 'es' ? 'Otoño 2026' : language.code === 'fr' ? 'Automne 2026' : language.code === 'de' ? 'Herbst 2026' : 'Autumn 2026'}</span>
                  <ArrowRightIcon className="h-3 w-3 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </span>
              </div>

              <div className="relative z-10 space-y-1 sm:space-y-1.5">
                <h4 className="font-display font-bold text-3xl sm:text-5xl uppercase tracking-tight leading-none text-white drop-shadow-md group-hover:text-white/95 transition-colors">
                  {siteConfig.name}
                </h4>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-sans text-white/90 uppercase tracking-widest font-medium drop-shadow-sm">
                    {language.code === 'ur' ? 'جریدہ • فن اور زندگی' : language.code === 'ar' ? 'مجلة • الفن والحياة' : 'Magazine • Art & Life'}
                  </p>
                  <span className="text-[11px] font-sans font-semibold text-white/80 group-hover:text-white group-hover:underline flex items-center gap-1">
                    <span>{language.code === 'ur' ? 'شمارہ پڑھیں' : language.code === 'ar' ? 'اقرأ العدد' : language.code === 'es' ? 'Leer Número' : language.code === 'fr' ? 'Lire le Numéro' : language.code === 'de' ? 'Ausgabe lesen' : 'Read Issue'}</span>
                    <ArrowRightIcon className="h-3 w-3 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>

            {/* Editorial Specifications Document Card (Word/Docs Clean Style) */}
            <div className="bg-editorial-surface border border-editorial-border rounded-xl overflow-hidden shadow-xs space-y-0">
              <div className="px-4 py-3 bg-editorial-surface-subtle border-b border-editorial-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DocumentTextIcon className="h-4 w-4 text-editorial-text" />
                  <span className="font-sans font-semibold text-xs text-editorial-text tracking-wide">
                    {t.printSpecsTitle}
                  </span>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-sans font-medium bg-editorial-text/10 text-editorial-text border border-editorial-border/60">
                  {language.code === 'ur' ? 'محدود اشاعت' : language.code === 'ar' ? 'نسخ محدودة' : language.code === 'es' ? 'Tirada Limitada' : language.code === 'fr' ? 'Tirage Limité' : language.code === 'de' ? 'Limitierte Auflage' : 'Limited Run'}
                </span>
              </div>

              <div className="divide-y divide-editorial-border/60 text-xs font-sans">
                {[
                  t.printSpecsFormat,
                  t.printSpecsPaper,
                  t.printSpecsBinding,
                  t.printSpecsCopies,
                ].map((raw, i) => {
                  const splitIdx = raw.indexOf(':');
                  const label = splitIdx !== -1 ? raw.slice(0, splitIdx).trim() : '';
                  const value = splitIdx !== -1 ? raw.slice(splitIdx + 1).trim() : raw;
                  return (
                    <div key={i} className="px-3.5 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-3">
                      <span className="text-editorial-muted font-medium shrink-0">{label}</span>
                      <span className="text-editorial-text font-semibold text-end truncate">{value}</span>
                    </div>
                  );
                })}
              </div>

              <div className="p-3 bg-editorial-surface-subtle/50 border-t border-editorial-border/60">
                <Link
                  to={localePath('/articles?category=art-and-culture')}
                  className="flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-full bg-editorial-surface hover:bg-editorial-text hover:text-editorial-bg text-editorial-text border border-editorial-border font-sans text-xs font-semibold transition-all shadow-xs text-center group"
                >
                  <span>{language.code === 'ur' ? 'فن اور زندگی کے مقالات دیکھیں' : language.code === 'ar' ? 'استكشف مقالات الفن والحياة' : language.code === 'es' ? 'Explorar Artículos de Arte y Vida' : language.code === 'fr' ? 'Explorer les Articles Art & Vie' : language.code === 'de' ? 'Artikel zu Kunst & Leben entdecken' : 'Explore Art & Life Articles'}</span>
                  <ArrowRightIcon className="h-3.5 w-3.5 rtl:rotate-180 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </Link>
              </div>
            </div>

            <div className="pt-2 text-xs font-sans text-editorial-muted leading-relaxed flex items-start gap-2">
              <span className="text-editorial-text font-medium leading-none">•</span>
              <span>{language.code === 'ur' ? 'دنیا بھر کے منتخب کتب خانوں میں دستیاب۔ معیاری پیپر پر طبع شدہ۔' : language.code === 'ar' ? 'متوفر عالمياً في مكتبات معمارية مختارة. مطبوع يدوياً على ورق فاخر.' : language.code === 'es' ? 'Disponible globalmente en librerías selectas. Impreso a mano en papel de 120 g/m².' : language.code === 'fr' ? 'Disponible dans des librairies sélectionnées. Tiré sur papier d’art 120 g/m².' : language.code === 'de' ? 'Weltweit in ausgewählten Buchhandlungen erhältlich. Gedruckt auf 120g/m² Kunstdruckpapier.' : 'Available globally in selected bookshops and galleries. Hand-printed on 120gsm recycled newsprint paper.'}</span>
            </div>
          </aside>
        </div>
      </section>

      {/* 6. Latest Chronological Articles & Dispatches (Distinct Categories) */}
      <div className="defer-section">
        <LatestArticlesFeed articles={latestFeedArticles} limit={4} />
      </div>

      {/* 6b. Multi-Category Showcase & Disciplines Matrix */}
      <div className="defer-section">
        <MultiCategoryShowcase articles={multiCategoryArticles} />
      </div>

      {/* 7. Curated Architectural Monograph Spotlight */}
      <div className="defer-section">
        <EditorialSpotlight />
      </div>

      {/* 8. Editorial Disciplines & Pillars */}
      <div className="defer-section">
        <EditorialDisciplines />
      </div>

      {/* 9. Contributing Critics & Typographers Masthead Strip */}
      <div className="defer-section">
        <EditorialMastheadStrip />
      </div>

      {/* 10. Editorial Manifesto Banner */}
      <div className="defer-section">
        <ManifestoBanner />
      </div>

      {/* 11. Editorial FAQ & Inquiries */}
      <div className="defer-section">
        <EditorialFaq />
      </div>

      {/* 12. The Weekly Sunday Dispatch with Editorial Background Image */}
      <div className="defer-section">
        <EditorialDispatch />
      </div>
    </div>
  );
}
