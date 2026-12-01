import { lazy } from 'react';

export const Articles = lazy(() => import('./pages/Articles').then((m) => ({ default: m.Articles })));
export const Categories = lazy(() =>
  import('./pages/Categories').then((m) => ({ default: m.Categories }))
);
export const CategoryDetail = lazy(() =>
  import('./pages/CategoryDetail').then((m) => ({ default: m.CategoryDetail }))
);
export const Article = lazy(() => import('./pages/Article').then((m) => ({ default: m.Article })));
export const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));
export const Author = lazy(() => import('./pages/Author').then((m) => ({ default: m.Author })));
export const Tag = lazy(() => import('./pages/Tag').then((m) => ({ default: m.Tag })));
export const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
export const Contact = lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })));
export const Terms = lazy(() => import('./pages/Terms').then((m) => ({ default: m.Terms })));
export const Privacy = lazy(() => import('./pages/Privacy').then((m) => ({ default: m.Privacy })));
export const EditorialPolicy = lazy(() =>
  import('./pages/EditorialPolicy').then((m) => ({ default: m.EditorialPolicy }))
);
export const Disclaimer = lazy(() =>
  import('./pages/Disclaimer').then((m) => ({ default: m.Disclaimer }))
);

export const Markets = lazy(() => import('./pages/Markets').then((m) => ({ default: m.Markets })));
export const MarketDetail = lazy(() =>
  import('./pages/MarketDetail').then((m) => ({ default: m.MarketDetail }))
);
export const MarketScreener = lazy(() =>
  import('./pages/MarketScreener').then((m) => ({ default: m.MarketScreener }))
);
export const MarketHeatmap = lazy(() =>
  import('./pages/MarketHeatmap').then((m) => ({ default: m.MarketHeatmap }))
);
export const MarketTerminal = lazy(() =>
  import('./pages/MarketTerminal').then((m) => ({ default: m.MarketTerminal }))
);
export const Tools = lazy(() => import('./pages/Tools').then((m) => ({ default: m.Tools })));
export const ImageConverter = lazy(() =>
  import('./pages/tools/ImageConverter').then((m) => ({ default: m.ImageConverter }))
);
export const VideoToAudioExtractor = lazy(() =>
  import('./pages/tools/VideoToAudioExtractor').then((m) => ({ default: m.VideoToAudioExtractor }))
);
export const PdfTools = lazy(() =>
  import('./pages/tools/PdfTools').then((m) => ({ default: m.PdfTools }))
);
export const FinancialCalculator = lazy(() =>
  import('./pages/tools/FinancialCalculator').then((m) => ({ default: m.FinancialCalculator }))
);
export const HealthCalculator = lazy(() =>
  import('./pages/tools/HealthCalculator').then((m) => ({ default: m.HealthCalculator }))
);
export const EBooks = lazy(() => import('./pages/EBooks').then((m) => ({ default: m.EBooks })));
export const EBookDetail = lazy(() =>
  import('./pages/EBookDetail').then((m) => ({ default: m.EBookDetail }))
);
