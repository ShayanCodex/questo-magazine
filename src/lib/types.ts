export interface SiteLanguage {
  code: string;
  name: string;
  dir: 'ltr' | 'rtl';
}

export interface SiteConfig {
  name: string;
  description: string;
  url: string;
  defaultLanguage: string;
  languages: SiteLanguage[];
}

export type BlockType = 'p' | 'h2' | 'h3' | 'ul' | 'ol' | 'quote' | 'code' | 'image' | 'video' | 'chart';

export interface ChartSeries {
  label: string;
  color?: string;
  values: number[];
}

export interface ChartSpec {
  title: string;
  subtitle?: string;
  unit?: string;
  source?: string;
  labels: string[];
  series: ChartSeries[];
}

export interface ContentBlock {
  type: BlockType;
  text?: string;
  cite?: string;
  items?: string[];
  lang?: string;
  code?: string;
  src?: string;
  alt?: string;
  caption?: string;
  title?: string;
  poster?: string;
  chart?: ChartSpec;
}

export interface ArticleData {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  updated?: string;
  author: string;
  tags: string[];
  category?: string;
  subcategory?: string;
  body: ContentBlock[];
  image?: string;
  imageAlt?: string;
  featured?: boolean;
  sourceHash?: string;
  isFallback?: boolean; // Set true when serving English fallback on untranslated route
  references?: { label: string; url?: string }[];
}

export interface SearchItem {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  tags: string[];
  category?: string;
  subcategory?: string;
  author: string;
  minRead?: number;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface I18nStrings {
  menu: string;
  close: string;
  home: string;
  articles: string;
  latest: string;
  allArticles: string;
  topics: string;
  languages: string;
  minRead: string;
  editOnGitHub: string;
  backToArticles: string;
  fallbackNotice: string;
  skipToContent: string;
  pageNotFound: string;
  pageNotFoundDesc: string;
  returnHome: string;
  articlesTagged: string;
  noArticlesFound: string;
  newsTicker: string;
  tickerHeadline: string;
  printMagazine: string;
  issueNumber: string;
  textBy: string;
  search: string;
  searchPlaceholder: string;
  searchShortcut: string;
  allTopics: string;
  sortBy: string;
  newest: string;
  oldest: string;
  articlesFound: string;
  resetFilters: string;
  noSearchResults: string;
  quickSearch: string;
  clearSearch: string;
  editorialDisciplines: string;
  disciplinesSubtitle: string;
  faqTitle: string;
  faqSubtitle: string;
  manifestoText: string;
  manifestoAuthor: string;
  newsletterTitle: string;
  newsletterSubtitle: string;
  newsletterPlaceholder: string;
  newsletterButton: string;
  newsletterSuccess: string;
  printSpecsTitle: string;
  printSpecsFormat: string;
  printSpecsPaper: string;
  printSpecsBinding: string;
  printSpecsCopies: string;
  orderPrintCopy: string;
  readMore: string;
  theme?: string;
  lightMode?: string;
  darkMode?: string;
  categories?: string;
  subcategories?: string;
  allCategories?: string;
  allSubcategories?: string;
  suggestions?: string;
  searchSuggestions?: string;
  clearAllFilters?: string;
  activeFilters?: string;
  nextPage?: string;
  prevPage?: string;
  page?: string;
  of?: string;
  showingArticles?: string;
  categoriesArchiveTitle?: string;
  categoriesSubtitle?: string;
  relatedArticles?: string;
  exploreSubcategories?: string;
  allCategoriesAtoZ?: string;
  markets?: string;
  marketsSubtitle?: string;
  tools?: string;
  saved?: string;
  save?: string;
  savedReadingList?: string;
  openReadingList?: string;
  copy?: string;
  copied?: string;
  discussion?: string;
  views?: string;
  view?: string;
  textSize?: string;
  listen?: string;
  listening?: string;
  paused?: string;
  stop?: string;
  tableOfContents?: string;
  footerMission?: string;
  globalEdition?: string;
  disciplines?: string;
  theJournal?: string;
  interactiveUtilities?: string;
  aboutManifesto?: string;
  theMasthead?: string;
  pitchMonograph?: string;
  termsOfService?: string;
  privacyDisclosures?: string;
  editorialCms?: string;
  syndicationAndLocales?: string;
  allRightsReserved?: string;
  zeroTracker?: string;
  edgeVerified?: string;
  globalMarketIntelligence?: string;
  navigationDescription?: string;
  shareOnTwitter?: string;
  shareOnLinkedIn?: string;
  shareOnWhatsApp?: string;
  authors?: string;
  communityDiscourse?: string;
  joinDiscussion?: string;
  postComment?: string;
  posting?: string;
  commentPlaceholder?: string;
  namePlaceholder?: string;
  noCommentsYet?: string;
  beFirstToComment?: string;
  reply?: string;
  replyingTo?: string;
  cancelReply?: string;
  delete?: string;
  like?: string;
  unlike?: string;
  mostAppreciated?: string;
  recommendedReading?: string;
  relatedMonographs?: string;
  writtenByEditor?: string;
  moreBy?: string;
  readArticle?: string;
  recent?: string;
  clear?: string;
  recommendedAcrossQuesto?: string;
  navigateKey?: string;
  selectKey?: string;
  closeKey?: string;
  showing?: string;
  resultsAcrossQuesto?: string;
  copyQuote?: string;
  copiedQuote?: string;
  share?: string;
  emptyReadingList?: string;
  emptyReadingListDesc?: string;
  browseArticles?: string;
  savedMonographs?: string;
  active?: string;
  explore?: string;
  alphabetical?: string;
  byArticleCount?: string;
  zoomArtwork?: string;
  weeklyJournal?: string;
  zeroSpam?: string;
  latestDispatches?: string;
  chronologicalPublishing?: string;
  exploreAllArticles?: string;
  monographOfTheMonth?: string;
  editorialSpotlight?: string;
  contributingCritics?: string;
  globalPerspectives?: string;
  viewFullMasthead?: string;
  filterNiche?: string;
  allNiches?: string;
  categoryRss?: string;
  inquiriesAndStandards?: string;
  clickToFilter?: string;
  noMatchingResults?: string;
  trySearchingKeywords?: string;
  browse?: string;
  authorBy?: string;
  newsletterBullet1?: string;
  newsletterBullet2?: string;
  newsletterBullet3?: string;
  ebooks?: string;
}

export interface EBook {
  slug: string;
  identifier: string;
  title: string;
  originalTitle: string;
  author: string;
  year: string;
  category: string;
  subdiscipline: string;
  pageCount: number;
  coverUrl: string;
  pdfUrl: string;
  publicDomainStatus: string;
  license: string;
  archiveSourceUrl: string;
  curatedContext: string;
  keyThemes: string[];
  authorBio: string;
  readingTimeHours: number;
}
