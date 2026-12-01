import type { ArticleData } from './types';
import { getArticleCategory } from './categories';

export function selectLatestFeedArticles(
  articles: ArticleData[],
  limit = 4,
  excludeSlugs?: Set<string>
): ArticleData[] {
  const chronological = [...articles]
    .filter((a) => !excludeSlugs || !excludeSlugs.has(a.slug))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const selected: ArticleData[] = [];
  const seenCategories = new Set<string>();

  // Pass 1: Select the freshest article from distinct categories
  for (const art of chronological) {
    const { category } = getArticleCategory(art);
    if (!seenCategories.has(category.id)) {
      seenCategories.add(category.id);
      selected.push(art);
      if (selected.length >= limit) break;
    }
  }

  // Pass 2: If distinct categories are fewer than limit, fill with remaining newest
  if (selected.length < limit) {
    for (const art of chronological) {
      if (!selected.some((s) => s.slug === art.slug)) {
        selected.push(art);
        if (selected.length >= limit) break;
      }
    }
  }

  return selected;
}
