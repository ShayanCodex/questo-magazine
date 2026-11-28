import type { ArticleData, ContentBlock } from './types';
import { defaultLanguage } from './site';

const STR_CACHE: Record<string, Map<string, string>> = {};
const ARTICLE_CACHE = new Map<string, ArticleData>();
const DELIM = '\n|||\n';

function getStrMap(lang: string): Map<string, string> {
  if (!STR_CACHE[lang]) {
    STR_CACHE[lang] = new Map<string, string>();
  }
  return STR_CACHE[lang];
}

async function fetchGoogleTranslateChunk(text: string, targetLang: string): Promise<string> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
    targetLang
  )}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Translate failed (${res.status})`);
  }
  const data = (await res.json()) as unknown[][];
  const segments = Array.isArray(data?.[0]) ? data[0] : [];
  return segments.map((s) => (Array.isArray(s) && typeof s[0] === 'string' ? s[0] : '')).join('');
}

export async function translateTextBatch(texts: string[], targetLang: string): Promise<string[]> {
  if (!targetLang || targetLang === defaultLanguage || texts.length === 0) {
    return texts;
  }

  const map = getStrMap(targetLang);
  const results = Array.from<string>({ length: texts.length });
  const missingIndices: number[] = [];

  for (let i = 0; i < texts.length; i++) {
    const src = texts[i];
    if (!src || !src.trim()) {
      results[i] = src;
    } else if (map.has(src)) {
      results[i] = map.get(src)!;
    } else {
      results[i] = src;
      missingIndices.push(i);
    }
  }

  if (missingIndices.length === 0) {
    return results;
  }

  // Group missing strings into ~1,600-char chunks for fast parallel translation
  const chunks: { indices: number[]; joined: string }[] = [];
  let curIndices: number[] = [];
  let curLen = 0;

  for (const idx of missingIndices) {
    const str = texts[idx];
    if (curIndices.length > 0 && curLen + str.length + DELIM.length > 1600) {
      chunks.push({ indices: curIndices, joined: curIndices.map((i) => texts[i]).join(DELIM) });
      curIndices = [idx];
      curLen = str.length;
    } else {
      curIndices.push(idx);
      curLen += str.length + DELIM.length;
    }
  }
  if (curIndices.length > 0) {
    chunks.push({ indices: curIndices, joined: curIndices.map((i) => texts[i]).join(DELIM) });
  }

  await Promise.all(
    chunks.map(async (chunk) => {
      try {
        const translatedJoined = await fetchGoogleTranslateChunk(chunk.joined, targetLang);
        const parts = translatedJoined.split(/\n?\s*\|\|\|\s*\n?/);
        if (parts.length === chunk.indices.length) {
          for (let j = 0; j < chunk.indices.length; j++) {
            const origIdx = chunk.indices[j];
            const val = parts[j].trim() || texts[origIdx];
            results[origIdx] = val;
            map.set(texts[origIdx], val);
          }
        } else {
          // Fallback: translate individually if delimiter split shifted
          await Promise.all(
            chunk.indices.map(async (origIdx) => {
              try {
                const single = (await fetchGoogleTranslateChunk(texts[origIdx], targetLang)).trim();
                if (single) {
                  results[origIdx] = single;
                  map.set(texts[origIdx], single);
                }
              } catch {
                // Keep original
              }
            })
          );
        }
      } catch {
        // Keep original text on network error
      }
    })
  );

  return results;
}

export async function translateArticleOnDemand(
  article: ArticleData,
  targetLang: string
): Promise<ArticleData> {
  if (!targetLang || targetLang === defaultLanguage || !article.isFallback) {
    return article;
  }

  const cacheKey = `${targetLang}:${article.slug}`;
  const memCached = ARTICLE_CACHE.get(cacheKey);
  if (memCached) return memCached;

  if (typeof window !== 'undefined') {
    try {
      const lsRaw = window.localStorage.getItem(`questo_tr_v1_${cacheKey}`);
      if (lsRaw) {
        const parsed = JSON.parse(lsRaw) as ArticleData;
        ARTICLE_CACHE.set(cacheKey, parsed);
        return parsed;
      }
    } catch {
      // Ignore storage errors
    }
  }

  // Collect all translatable strings in order
  const queue: string[] = [article.title, article.excerpt];
  const blockMappings: Array<{
    blockIdx: number;
    textIdx?: number;
    itemIndices?: number[];
    chartTitleIdx?: number;
    chartSubIdx?: number;
  }> = [];

  (article.body || []).forEach((block, blockIdx) => {
    if (['p', 'h2', 'h3', 'quote'].includes(block.type) && block.text) {
      const textIdx = queue.length;
      queue.push(block.text);
      blockMappings.push({ blockIdx, textIdx });
    } else if (['ul', 'ol'].includes(block.type) && Array.isArray(block.items)) {
      const itemIndices = block.items.map((item) => {
        const idx = queue.length;
        queue.push(item);
        return idx;
      });
      blockMappings.push({ blockIdx, itemIndices });
    } else if (block.type === 'chart' && block.chart) {
      const chartTitleIdx = queue.length;
      queue.push(block.chart.title);
      let chartSubIdx: number | undefined;
      if (block.chart.subtitle) {
        chartSubIdx = queue.length;
        queue.push(block.chart.subtitle);
      }
      blockMappings.push({ blockIdx, chartTitleIdx, chartSubIdx });
    }
  });

  const translated = await translateTextBatch(queue, targetLang);
  const newBody: ContentBlock[] = (article.body || []).map((b) => ({ ...b }));

  for (const m of blockMappings) {
    const b = newBody[m.blockIdx];
    if (m.textIdx !== undefined) {
      b.text = translated[m.textIdx];
    }
    if (m.itemIndices) {
      b.items = m.itemIndices.map((i) => translated[i]);
    }
    if (b.chart && m.chartTitleIdx !== undefined) {
      b.chart = {
        ...b.chart,
        title: translated[m.chartTitleIdx],
        subtitle: m.chartSubIdx !== undefined ? translated[m.chartSubIdx] : b.chart.subtitle,
      };
    }
  }

  const result: ArticleData = {
    ...article,
    title: translated[0] || article.title,
    excerpt: translated[1] || article.excerpt,
    body: newBody,
    isFallback: false,
  };

  ARTICLE_CACHE.set(cacheKey, result);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(`questo_tr_v1_${cacheKey}`, JSON.stringify(result));
    } catch {
      // Ignore quota errors
    }
  }

  return result;
}

export async function translateCardsBatch(
  cards: ArticleData[],
  targetLang: string
): Promise<ArticleData[]> {
  if (!targetLang || targetLang === defaultLanguage || cards.length === 0) {
    return cards;
  }

  const queue: string[] = [];
  const cardIndices: Array<{ idx: number; titleIdx: number; excerptIdx: number }> = [];

  cards.forEach((card, idx) => {
    if (!card.isFallback) return;
    const titleIdx = queue.length;
    queue.push(card.title);
    const excerptIdx = queue.length;
    queue.push(card.excerpt);
    cardIndices.push({ idx, titleIdx, excerptIdx });
  });

  if (queue.length === 0) return cards;

  const translated = await translateTextBatch(queue, targetLang);
  const next = [...cards];
  for (const m of cardIndices) {
    next[m.idx] = {
      ...next[m.idx],
      title: translated[m.titleIdx] || next[m.idx].title,
      excerpt: translated[m.excerptIdx] || next[m.excerptIdx].excerpt,
      isFallback: false,
    };
  }
  return next;
}
