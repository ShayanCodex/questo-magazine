import { useState, useEffect } from 'react';
import { useLoaderData, useParams, useLocation } from 'react-router-dom';
import type { ArticleData, BreadcrumbItem } from '../lib/types';
import { useLanguage } from '../lib/lang-context';
import { createBreadcrumbJsonLd } from '../lib/breadcrumbs';
import { formatTopicName } from '../lib/categories';
import { loadArticleCards } from '../lib/content';
import { Seo } from '../components/Seo';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ArticleList } from '../components/ArticleList';

interface TagLoaderData {
  tag: string;
  articles: ArticleData[];
  pathname: string;
}

export function Tag() {
  const loaderData = useLoaderData() as TagLoaderData | null | undefined;
  const { tag: paramTag } = useParams<{ tag: string }>();
  const location = useLocation();
  const { t, localePath, language } = useLanguage();

  const tag = loaderData?.tag || paramTag || '';
  const pathname = loaderData?.pathname || location.pathname;
  const [articles, setArticles] = useState<ArticleData[]>(loaderData?.articles || []);

  useEffect(() => {
    if (loaderData?.articles && loaderData.tag === tag) {
      setArticles(loaderData.articles);
      return;
    }
    if (!tag) return;
    let active = true;
    loadArticleCards(language.code)
      .then((all) => {
        if (!active) return;
        const lower = tag.toLowerCase();
        setArticles(all.filter((a) => a.tags.some((tg) => tg.toLowerCase() === lower)));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [loaderData, tag, language.code]);

  const formattedTagName = formatTopicName(tag);

  const breadcrumbs: BreadcrumbItem[] = [
    { label: t.home, href: localePath('/') },
    { label: t.articles, href: localePath('/articles') },
    { label: formattedTagName },
  ];

  return (
    <div className="space-y-12">
      <Seo
        title={`${t.articlesTagged} #${tag}`}
        description={`Articles, essays, and notes tagged with #${tag}.`}
        pathname={pathname}
        breadcrumbsJsonLd={createBreadcrumbJsonLd(breadcrumbs)}
        keywords={[tag, formattedTagName, 'Questo magazine', 'topic archive']}
      />

      <header className="space-y-6">
        <Breadcrumbs items={breadcrumbs} />

        <div className="space-y-2">
          <span className="text-xs font-sans font-medium uppercase tracking-widest text-editorial-muted">
            {t.topics}
          </span>
          <h1 className="font-display font-bold text-[clamp(2.5rem,5vw,4.5rem)] leading-none tracking-tight text-editorial-text">
            {formattedTagName}
          </h1>
        </div>
      </header>

      <section className="pt-4">
        <ArticleList articles={articles} />
      </section>
    </div>
  );
}

