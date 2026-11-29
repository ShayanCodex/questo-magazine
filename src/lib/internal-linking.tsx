import React from 'react';
import { Link } from 'react-router-dom';

export interface HubTopicRule {
  keywords: string[];
  targetPath: string;
  label: string;
}

export const TOPICAL_HUB_RULES: HubTopicRule[] = [
  {
    keywords: ['artificial intelligence', 'machine learning', 'neural networks', 'semiconductor', 'quantum computing'],
    targetPath: '/categories/technology',
    label: 'Technology & AI Systems',
  },
  {
    keywords: ['spatial design', 'brutalist architecture', 'modernist architecture', 'architectural theory', 'urban planning'],
    targetPath: '/categories/architecture-and-space',
    label: 'Architecture & Space',
  },
  {
    keywords: ['macroeconomics', 'financial markets', 'sovereign debt', 'monetary policy', 'central bank', 'bond yield'],
    targetPath: '/categories/finance',
    label: 'Finance & Markets',
  },
  {
    keywords: ['cryptography', 'zero knowledge', 'blockchain', 'distributed consensus', 'decentralized finance'],
    targetPath: '/categories/crypto',
    label: 'Crypto & Cryptography',
  },
  {
    keywords: ['culinary science', 'gastronomy', 'fermentation', 'maillard reaction'],
    targetPath: '/categories/food',
    label: 'Food & Culinary Craft',
  },
  {
    keywords: ['astrophysics', 'cosmology', 'gravitational waves', 'orbital mechanics', 'nuclear fusion', 'exoplanet'],
    targetPath: '/categories/science',
    label: 'Science & Physics',
  },
  {
    keywords: ['cellular longevity', 'mitochondrial', 'hypertrophy', 'endurance training'],
    targetPath: '/categories/fitness',
    label: 'Fitness & Longevity',
  },
  {
    keywords: ['geopolitical', 'global supply chains', 'international relations', 'antitrust'],
    targetPath: '/categories/news',
    label: 'World News & Geopolitics',
  },
  {
    keywords: ['typography', 'grid system', 'swiss design', 'editorial layout'],
    targetPath: '/categories/design-and-typography',
    label: 'Design & Typography',
  },
  {
    keywords: ['power grid', 'desalination', 'geothermal', 'high speed rail', 'battery'],
    targetPath: '/categories/engineering-and-technology',
    label: 'Engineering & Infrastructure',
  },
  {
    keywords: ['public domain', 'classical manuscripts', 'heritage digital library', 'unabridged e-books'],
    targetPath: '/ebooks',
    label: 'Public Domain Heritage Library',
  },
  {
    keywords: ['editorial standards', 'fact-checking desk', 'two-tiered review'],
    targetPath: '/editorial-policy',
    label: 'Editorial Policy & Standards',
  },
];

/**
 * Contextually transforms a single paragraph text into an element tree containing
 * at most one authoritative contextual internal link per paragraph, and at most
 * maxTotalLinks throughout the entire article body.
 */
export function linkifyParagraph(
  text: string,
  linkedTopics: Set<string>,
  localePath: (path: string) => string,
  maxTotalLinks = 3
): React.ReactNode {
  if (!text || linkedTopics.size >= maxTotalLinks) {
    return text;
  }

  // Find the earliest matching keyword in the text
  let bestMatch: { rule: HubTopicRule; matchedKeyword: string; index: number } | null = null;

  for (const rule of TOPICAL_HUB_RULES) {
    if (linkedTopics.has(rule.targetPath)) continue;

    for (const keyword of rule.keywords) {
      // Word-boundary case-insensitive search
      const regex = new RegExp(`\\b(${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'i');
      const match = regex.exec(text);
      if (match) {
        if (!bestMatch || match.index < bestMatch.index) {
          bestMatch = { rule, matchedKeyword: match[0], index: match.index };
        }
      }
    }
  }

  if (!bestMatch) {
    return text;
  }

  // Register topic as linked
  linkedTopics.add(bestMatch.rule.targetPath);

  const before = text.slice(0, bestMatch.index);
  const matchedText = bestMatch.matchedKeyword;
  const after = text.slice(bestMatch.index + matchedText.length);

  return (
    <>
      {before}
      <Link
        to={localePath(bestMatch.rule.targetPath)}
        title={`Explore more on ${bestMatch.rule.label}`}
        className="font-medium text-editorial-text underline decoration-editorial-text/30 hover:decoration-editorial-text transition-all hover:text-accent"
      >
        {matchedText}
      </Link>
      {after}
    </>
  );
}
