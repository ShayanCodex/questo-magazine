import { lazy, Suspense, type ComponentType } from 'react';
import type { RouteRecord } from 'vite-react-ssg';
import { siteConfig } from './lib/site';
import {
  loadArticleCards,
  loadRecentArticleCards,
  loadArticle,
  loadAllTags,
  getAvailableRealLanguages,
} from './lib/content';
import { getArticleCategory, getCategoryById } from './lib/categories';
import { getAuthorBySlug } from './data/authors';
import { LanguageRoot } from './components/LanguageRoot';
import { RouteErrorBoundary } from './components/RouteErrorBoundary';
import {
  PageWidgetSkeleton,
  ArticleSkeleton,
  ListGridSkeleton,
  SimplePageSkeleton,
  EBookDetailSkeleton,
} from './components/WidgetSkeleton';
import { Home } from './pages/Home';
import {
  Articles,
  Categories,
  CategoryDetail,
  Article,
  NotFound,
  Author,
  Tag,
  About,
  Contact,
  Terms,
  Privacy,
  EditorialPolicy,
  Disclaimer,
  Markets,
  MarketDetail,
  MarketScreener,
  MarketHeatmap,
  MarketTerminal,
  Tools,
  ImageConverter,
  VideoToAudioExtractor,
  PdfTools,
  FinancialCalculator,
  HealthCalculator,
  EBooks,
  EBookDetail,
} from './route-pages';
const AdminDashboard = import.meta.env.DEV
  ? lazy(() => import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard })))
  : null;

function withSuspense(Component: ComponentType, fallback = <PageWidgetSkeleton />) {
  return (
    <Suspense fallback={fallback}>
      <Component />
    </Suspense>
  );
}

const defaultLangObj =
  siteConfig.languages.find((l) => l.code === siteConfig.defaultLanguage) ||
  siteConfig.languages[0];

function createLanguageSubtree(lang: typeof defaultLangObj): RouteRecord {
  const isDefault = lang.code === siteConfig.defaultLanguage;
  const path = isDefault ? '/' : lang.code;

  return {
    path,
    element: <LanguageRoot language={lang} />,
    errorElement: <RouteErrorBoundary />,
    loader: async () => {
      const allTags = await loadAllTags();
      return { tags: allTags.slice(0, 120) };
    },
    children: [
      {
        index: true,
        element: <Home />,
        loader: async ({ request }) => {
          const url = new URL(request.url);
          const cards = await loadRecentArticleCards(lang.code);
          return { articles: cards.slice(0, 48), pathname: url.pathname };
        },
      },
      {
        path: 'articles',
        element: withSuspense(Articles, <ListGridSkeleton />),
        loader: async ({ request }) => {
          const url = new URL(request.url);
          const articles = await loadRecentArticleCards(lang.code);
          return { articles: articles.slice(0, 60), pathname: url.pathname };
        },
      },
      {
        path: 'ebooks',
        element: withSuspense(EBooks, <ListGridSkeleton />),
      },
      {
        path: 'ebooks/:slug',
        element: withSuspense(EBookDetail, <EBookDetailSkeleton />),
      },
      {
        path: 'markets',
        element: withSuspense(Markets),
      },
      {
        path: 'markets/screener',
        element: withSuspense(MarketScreener),
      },
      {
        path: 'markets/heatmap',
        element: withSuspense(MarketHeatmap),
      },
      {
        path: 'markets/terminal',
        element: withSuspense(MarketTerminal),
      },
      {
        path: 'markets/:slug',
        element: withSuspense(MarketDetail),
      },
      {
        path: 'tools',
        element: withSuspense(Tools, <ListGridSkeleton />),
      },
      {
        path: 'tools/image-converter',
        element: withSuspense(ImageConverter),
      },
      {
        path: 'tools/audio-extractor',
        element: withSuspense(VideoToAudioExtractor),
      },
      {
        path: 'tools/pdf-tools',
        element: withSuspense(PdfTools),
      },
      {
        path: 'tools/financial-calculator',
        element: withSuspense(FinancialCalculator),
      },
      {
        path: 'tools/health-calculator',
        element: withSuspense(HealthCalculator),
      },
      {
        path: 'categories',
        element: withSuspense(Categories, <ListGridSkeleton />),
        loader: async ({ request }) => {
          const url = new URL(request.url);
          const articles = await loadRecentArticleCards(lang.code);
          return { articles: articles.slice(0, 60), pathname: url.pathname };
        },
      },
      {
        path: 'categories/:slug',
        element: withSuspense(CategoryDetail, <ListGridSkeleton />),
        loader: async ({ params, request }) => {
          const slug = params.slug;
          if (!slug) {
            throw new Response('Not Found', { status: 404 });
          }
          const category = getCategoryById(slug);
          if (!category) {
            throw new Response('Not Found', { status: 404 });
          }
          const allArticles = await loadArticleCards(lang.code);
          const filtered = allArticles.filter(
            (a) => getArticleCategory(a).category.id === slug
          );
          const url = new URL(request.url);
          return {
            category,
            articles: filtered.slice(0, 40),
            pathname: url.pathname,
          };
        },
        errorElement: withSuspense(NotFound, <SimplePageSkeleton />),
      },
      {
        path: 'authors/:slug',
        element: withSuspense(Author),
        loader: async ({ params, request }) => {
          const slug = params.slug;
          if (!slug) {
            throw new Response('Not Found', { status: 404 });
          }
          const author = getAuthorBySlug(slug);
          if (!author) {
            throw new Response('Not Found', { status: 404 });
          }
          const allArticles = await loadArticleCards(lang.code);
          const normAuthor = author.name.toLowerCase().replace(/[’‘`]/g, "'");
          const filtered = allArticles.filter(
            (a) => a.author.toLowerCase().replace(/[’‘`]/g, "'") === normAuthor
          );
          const url = new URL(request.url);
          return {
            author,
            articles: filtered.slice(0, 40),
            pathname: url.pathname,
          };
        },
        errorElement: withSuspense(NotFound, <SimplePageSkeleton />),
      },
      {
        path: 'about',
        element: withSuspense(About),
      },
      {
        path: 'contact',
        element: withSuspense(Contact),
      },
      {
        path: 'terms',
        element: withSuspense(Terms),
      },
      {
        path: 'articles/:slug',
        element: withSuspense(Article, <ArticleSkeleton />),
        loader: async ({ params, request }) => {
          const slug = params.slug;
          if (!slug) {
            throw new Response('Not Found', { status: 404 });
          }
          const article = await loadArticle(slug, lang.code);
          if (!article) {
            throw new Response('Not Found', { status: 404 });
          }
          const relatedArticles: Awaited<ReturnType<typeof loadArticleCards>> = [];
          if (typeof window === 'undefined') {
            const allArticles = await loadArticleCards(lang.code);
            const articleCatId = getArticleCategory(article).category.id;
            const sortedCandidates = allArticles
              .filter((a) => a.slug !== slug && a.image !== article.image)
              .sort((a, b) => {
                const aSameCat = getArticleCategory(a).category.id === articleCatId;
                const bSameCat = getArticleCategory(b).category.id === articleCatId;
                if (aSameCat && !bSameCat) return -1;
                if (!aSameCat && bSameCat) return 1;
                return new Date(b.date).getTime() - new Date(a.date).getTime();
              });

            // Defensively ensure 100% unique images across up to 9 related article cards
            const seenImages = new Set<string>();
            if (article.image) seenImages.add(article.image);
            for (const cand of sortedCandidates) {
              if (relatedArticles.length >= 9) break;
              if (cand.image && seenImages.has(cand.image)) continue;
              if (cand.image) seenImages.add(cand.image);
              relatedArticles.push(cand);
            }
          }

          const url = new URL(request.url);
          return {
            article,
            relatedArticles,
            availableLanguages: getAvailableRealLanguages(slug),
            pathname: url.pathname,
          };
        },
        errorElement: withSuspense(NotFound, <SimplePageSkeleton />),
      },
      {
        path: 'tags/:tag',
        element: withSuspense(Tag),
        loader: async ({ params, request }) => {
          const tag = params.tag;
          if (!tag) {
            throw new Response('Not Found', { status: 404 });
          }
          const all = await loadArticleCards(lang.code);
          const filtered = all.filter((a) => a.tags?.includes(tag));
          const url = new URL(request.url);
          return {
            tag,
            articles: filtered,
            pathname: url.pathname,
          };
        },
        errorElement: withSuspense(NotFound, <SimplePageSkeleton />),
      },
      {
        path: 'privacy',
        element: withSuspense(Privacy),
      },
      {
        path: 'editorial-policy',
        element: withSuspense(EditorialPolicy),
      },
      {
        path: 'disclaimer',
        element: withSuspense(Disclaimer),
      },
      ...(AdminDashboard
        ? [
            {
              path: 'admin',
              element: withSuspense(AdminDashboard),
            },
          ]
        : []),
      {
        path: '*',
        element: withSuspense(NotFound, <SimplePageSkeleton />),
      },
    ],
  };
}

export const routes: RouteRecord[] = [
  ...siteConfig.languages.map((lang) => createLanguageSubtree(lang)),
  {
    path: '*',
    element: <LanguageRoot language={defaultLangObj} />,
    children: [
      {
        path: '*',
        element: withSuspense(NotFound, <SimplePageSkeleton />),
      },
    ],
  },
];

