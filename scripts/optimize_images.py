#!/usr/bin/env python3
"""
Re-encode the site photographs for the web and create responsive variants.

  python3 scripts/optimize_images.py            (run from the project root, needs Pillow)

For every photo listed in PHOTOS it writes, next to the original:
  name.webp        largest size (capped at MAX width, quality 80)
  name-1280.webp   for tablets / laptops
  name-640.webp    for phones
The originals are overwritten by the capped version, so run it on a fresh copy of the
originals only. Variant names must match src/lib/img.js.
"""
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'assets', 'images')
Q = 80

# path relative to public/assets/images : max width of the base file
PHOTOS = {
    'hero-quarry.webp': 1920, 'hero-loading.webp': 1920, 'hero-unloading.webp': 1920,
    'sand-lorry.webp': 1920, 'river-sand.webp': 1920, 'm-sand.webp': 1920,
    'aggregates.webp': 1920, 'red-bricks.webp': 1920, 'kankara.webp': 1920,
    'crusher-dust.webp': 1920, 'construction-supply.webp': 1200,
    **{f'services/{n}.webp': 1920 for n in [
        '01-residential-construction', '02-commercial-construction', '03-apartment-project',
        '04-bulk-sand-transportation', '05-builder-contractor-supply', '06-road-construction',
        '07-foundation-rcc', '08-construction-site-delivery']},
}
VARIANTS = (1280, 640)


def save(im, path, width):
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(path, 'WEBP', quality=Q, method=6)
    return im.size


def main():
    for rel, cap in PHOTOS.items():
        src = os.path.join(ROOT, rel)
        im = Image.open(src).convert('RGB')
        before = os.path.getsize(src)
        stem = src[:-5]
        for w in VARIANTS:
            if w < cap:
                save(im, f'{stem}-{w}.webp', w)
        size = save(im, src, cap)
        print(f'{rel:48s} {before // 1024:5d} KB -> {os.path.getsize(src) // 1024:4d} KB {size}')

    # small brand assets
    badge = os.path.join(ROOT, 'trust-badge.webp')
    Image.open(badge).resize((480, 480), Image.LANCZOS).save(badge, 'WEBP', quality=85, method=6)
    logo = Image.open(os.path.join(ROOT, 'jl-logo-mark.png')).convert('RGBA')
    logo.resize((192, round(logo.height * 192 / logo.width)), Image.LANCZOS).save(
        os.path.join(ROOT, 'jl-logo-mark.webp'), 'WEBP', quality=90, method=6)


if __name__ == '__main__':
    main()
