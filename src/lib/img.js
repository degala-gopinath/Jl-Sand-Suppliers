/* Responsive image helpers. Variants are produced by scripts/optimize_images.py:
   name-640.webp, name-1280.webp and the base name.webp (1920 px wide, 1200 px for construction-supply). */

const BASE = '/assets/images/'
const NO_1280 = new Set(['construction-supply.webp'])
const HAS_VARIANTS = /^(hero-|sand-lorry|river-sand|m-sand|aggregates|red-bricks|kankara|crusher-dust|construction-supply|services\/)/

const clean = (p) => p.replace(/^\/?assets\/images\//, '').replace(/^\//, '')

/** Full URL of an image under /assets/images/ (accepts 'x.webp' or '/assets/images/x.webp'). */
export const imgUrl = (p) => BASE + clean(p)

/** Smallest variant URL, for thumbnails and low-priority backgrounds. */
export const imgSmall = (p) => {
  const r = clean(p)
  return HAS_VARIANTS.test(r) ? BASE + r.replace(/\.webp$/, '-640.webp') : BASE + r
}

/** srcset string, or undefined when the image has no variants (logos, badges). */
export function srcSet(p) {
  const r = clean(p)
  if (!HAS_VARIANTS.test(r)) return undefined
  const stem = BASE + r.replace(/\.webp$/, '')
  const big = NO_1280.has(r) ? 1200 : 1920
  return [`${stem}-640.webp 640w`, !NO_1280.has(r) && `${stem}-1280.webp 1280w`, `${BASE}${r} ${big}w`].filter(Boolean).join(', ')
}

/** Props for <img>: src + srcSet + sizes. */
export const imgProps = (p, sizes = '100vw') => ({ src: imgUrl(p), srcSet: srcSet(p), sizes: srcSet(p) ? sizes : undefined })
