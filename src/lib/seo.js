import { useEffect } from 'react'
import { business } from '../config/site'

function upsertMeta(attr, key, content) {
  if (!content) return
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

/**
 * Updates per-route title, meta description, canonical URL, Open Graph/Twitter tags,
 * and optional route-specific JSON-LD structured data.
 */
export function useSEO({ title, description, path = '/', image = '/assets/images/hero-quarry.webp', jsonLd = null, noindex = false }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${business.name} ${business.city}` : `${business.name} ${business.city} | River Sand, M Sand, Aggregates, Bricks & Lorry Delivery`
    const desc = description || 'JL Sand Suppliers, Hyderabad — river sand, M sand / robo sand, aggregates (jelly), red bricks, kankara and crusher dust with lorry delivery since 2009.'
    const cleanPath = path.startsWith('/') ? path : `/${path}`
    const url = `${business.domain}${cleanPath === '/' ? '/' : cleanPath}`
    const imgUrl = image.startsWith('http') ? image : `${business.domain}${image}`

    document.title = fullTitle
    upsertMeta('name', 'description', desc)
    upsertMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1')
    upsertCanonical(url)
    upsertMeta('property', 'og:title', fullTitle)
    upsertMeta('property', 'og:description', desc)
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:image', imgUrl)
    upsertMeta('name', 'twitter:title', fullTitle)
    upsertMeta('name', 'twitter:description', desc)
    upsertMeta('name', 'twitter:image', imgUrl)

    const scriptId = 'jl-route-jsonld'
    let script = document.getElementById(scriptId)
    if (jsonLd) {
      if (!script) {
        script = document.createElement('script')
        script.id = scriptId
        script.type = 'application/ld+json'
        document.head.appendChild(script)
      }
      script.textContent = JSON.stringify(jsonLd)
    } else if (script) {
      script.remove()
    }
  }, [title, description, path, image, jsonLd, noindex])
}
