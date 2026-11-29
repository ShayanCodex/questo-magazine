/**
 * Rewrites heavy external image URLs (especially full-res Wikimedia Commons originals)
 * to edge-cached, responsive WebP/AVIF URLs so cards and hero images load rapidly.
 */
export function optimizeImageUrl(src: string, width = 640): string {
  if (!src) return src;
  if (
    src.startsWith('data:') ||
    src.startsWith('blob:') ||
    src.startsWith('/') ||
    src.includes('wsrv.nl')
  ) {
    return src;
  }

  try {
    const url = new URL(src);

    if (url.hostname === 'upload.wikimedia.org') {
      if (url.pathname.toLowerCase().endsWith('.svg')) {
        return src;
      }
      const cleanSource = `${url.origin}${url.pathname}`;
      return `https://wsrv.nl/?url=${encodeURIComponent(cleanSource)}&w=${width}&q=78&output=webp`;
    }

    if (url.hostname === 'images.unsplash.com') {
      url.searchParams.set('auto', 'format');
      url.searchParams.set('fit', 'crop');
      url.searchParams.set('w', String(width));
      url.searchParams.set('q', '78');
      return url.toString();
    }

    if (url.hostname === 'images.pexels.com') {
      url.searchParams.set('auto', 'compress');
      url.searchParams.set('cs', 'tinysrgb');
      url.searchParams.set('w', String(width));
      return url.toString();
    }

    return src;
  } catch {
    return src;
  }
}
