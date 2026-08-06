/**
 * Asset / font / favicon enumerator.
 *
 * Live use: paste into the console on the target page, save the JSON.
 * Artifact use: this is the inventory you must reproduce by parsing the supplied
 * HTML + CSS — images (incl. srcset), videos, background-images, inline SVGs,
 * font families, favicons. The `parentClasses` / `siblings` / `position` / `zIndex`
 * fields exist specifically to catch LAYERED compositions: two stacked <img> in one
 * container is two assets, and missing the overlay makes the clone look empty.
 */

function extractAssets() {
  const cs = (el, p) => getComputedStyle(el)[p];

  return JSON.stringify({
    images: [...document.querySelectorAll('img')].map((img) => ({
      src: img.src || img.currentSrc,
      srcset: img.srcset || null,
      alt: img.alt,
      width: img.naturalWidth,
      height: img.naturalHeight,
      parentClasses: img.parentElement?.className?.toString(),
      siblings: img.parentElement
        ? img.parentElement.querySelectorAll('img').length
        : 0,
      position: cs(img, 'position'),
      zIndex: cs(img, 'zIndex'),
    })),

    videos: [...document.querySelectorAll('video')].map((v) => ({
      src: v.src || v.querySelector('source')?.src,
      poster: v.poster,
      autoplay: v.autoplay,
      loop: v.loop,
      muted: v.muted,
    })),

    backgroundImages: [...document.querySelectorAll('*')]
      .filter((el) => {
        const bg = cs(el, 'backgroundImage');
        return bg && bg !== 'none';
      })
      .map((el) => ({
        url: cs(el, 'backgroundImage'),
        element: el.tagName + '.' + (el.className?.toString().split(' ')[0] || ''),
        zIndex: cs(el, 'zIndex'),
      })),

    svgCount: document.querySelectorAll('svg').length,

    fonts: [
      ...new Set(
        [...document.querySelectorAll('*')]
          .slice(0, 200)
          .map((el) => cs(el, 'fontFamily'))
      ),
    ],

    favicons: [...document.querySelectorAll('link[rel*="icon"]')].map((l) => ({
      href: l.href,
      sizes: l.sizes?.toString(),
    })),
  });
}
