import { useEffect, useRef, useState } from 'react'
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react'
import { reviewSummary, publishedReviews } from '../config/site'
import { Btn, Heading, Reveal, Tilt, Backdrop } from './ui'
import { CountUp } from './Cinematic'

/* Stars fill from left to right once the rating scrolls into view. */
function Stars({ rating, size = 22 }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('is-in'); io.disconnect() } }, { threshold: 0.6 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className="stars mt-3 flex gap-1" role="img" aria-label={`${rating} out of 5 stars`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className="relative inline-block" style={{ '--i': i }}>
          <Star size={size} className="text-jl-yellow/35" />
          <span className="star-fill absolute inset-y-0 left-0 overflow-hidden" style={{ '--w': `${Math.min(1, Math.max(0, rating - i)) * 100}%` }}>
            <Star size={size} className="fill-jl-yellow text-jl-yellow" />
          </span>
        </span>
      ))}
    </div>
  )
}

/*
  Review carousel. Uses native horizontal scroll-snap (smooth on touch, no layout thrash).
  Auto-advances every 5 s only when some cards are hidden; pauses on hover, focus, touch,
  when off screen and for reduced-motion users. All reviews stay on this site.
*/
function Carousel({ items }) {
  const track = useRef(null)
  const [page, setPage] = useState(0)
  const [pages, setPages] = useState(1)
  const hold = useRef(false)
  const seen = useRef(true)

  useEffect(() => {
    const el = track.current
    const measure = () => {
      const card = el.firstElementChild
      if (!card) return
      const per = Math.max(1, Math.round(el.clientWidth / card.getBoundingClientRect().width))
      setPages(Math.max(1, items.length - per + 1))
    }
    const onScroll = () => {
      const card = el.firstElementChild
      if (card) setPage(Math.round(el.scrollLeft / (card.getBoundingClientRect().width + 20)))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    el.addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting })
    io.observe(el)
    return () => { ro.disconnect(); io.disconnect(); el.removeEventListener('scroll', onScroll) }
  }, [items.length])

  const to = (i) => {
    const el = track.current
    const card = el.children[i]
    if (card) el.scrollTo({ left: card.offsetLeft - el.firstElementChild.offsetLeft, behavior: 'smooth' })
  }

  useEffect(() => {
    if (pages <= 1 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => {
      if (hold.current || !seen.current || document.hidden) return
      to((page + 1) % pages)
    }, 5000)
    return () => clearInterval(t)
  }, [page, pages])

  const holdOn = () => { hold.current = true }
  const holdOff = () => { hold.current = false }

  return (
    <div onPointerEnter={holdOn} onPointerLeave={holdOff} onFocus={holdOn} onBlur={holdOff} onTouchStart={holdOn}>
      <ul ref={track} className="review-track no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2" aria-label="Customer reviews" tabIndex={0}>
        {items.map((r, i) => (
          <li key={r.name} className="w-full shrink-0 snap-start md:w-[calc(50%-10px)] lg:w-[calc(33.333%-13.34px)]">
            <Reveal variant="rise" delay={i * 0.08} className="h-full">
              <Tilt className="h-full rounded-2xl" tilt={5}>
                <figure className="review-card card-cine flex h-full min-h-[300px] flex-col rounded-2xl border border-white/10 bg-jl-char p-6">
                  <div className="flex items-center justify-between">
                    <Quote size={26} className="text-jl-yellow" aria-hidden="true" />
                    <span className="rounded-full border border-white/15 px-3 py-1 text-xs text-jl-yellow">{r.source}</span>
                  </div>
                  <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-jl-ivory/85">{r.text}</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
                    <span className="review-avatar grid h-11 w-11 shrink-0 place-items-center rounded-full font-bold text-jl-black" aria-hidden="true">{r.name.split(' ').map((w) => w[0]).join('')}</span>
                    <span className="min-w-0">
                      <span className="block font-bold tracking-wide text-jl-ivory">{r.name}</span>
                      <span className="block text-xs leading-relaxed text-jl-ivory/70">{r.role} · {r.area}</span>
                    </span>
                  </figcaption>
                </figure>
              </Tilt>
            </Reveal>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3">
          <button type="button" onClick={() => to(Math.max(0, page - 1))} className="key3d grid h-11 w-11 place-items-center" aria-label="Previous review"><ChevronLeft size={18} /></button>
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" onClick={() => to(i)} aria-label={`Show review ${i + 1}`} aria-current={i === page ? 'true' : undefined} className="review-dot grid h-11 w-8 place-items-center"><i /></button>
          ))}
          <button type="button" onClick={() => to(Math.min(pages - 1, page + 1))} className="key3d grid h-11 w-11 place-items-center" aria-label="Next review"><ChevronRight size={18} /></button>
        </div>
      )}
    </div>
  )
}

export default function CustomerReviews({ home = false }) {
  const { rating, count, platforms } = reviewSummary
  return (
    <section id="reviews" aria-labelledby="customer-reviews-title" className="relative isolate overflow-hidden bg-jl-black py-16 sm:py-20">
      <Backdrop dust={false} />
      <div className="mx-auto max-w-7xl px-5">
        <div id="customer-reviews-title"><Heading eyebrow="Customer reviews" title="What Hyderabad builders say" /></div>
        <Reveal variant="unfold" className="mb-8">
          <div className="rating-panel flex flex-col gap-6 rounded-2xl border border-jl-yellow/30 bg-jl-char p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-5xl text-jl-yellow tabular-nums"><CountUp to={rating} decimals={1} duration={1400} /></span>
                <span className="text-xl text-jl-ivory/70">/ 5</span>
              </div>
              <Stars rating={rating} />
              <p className="mt-3 font-semibold text-jl-ivory"><CountUp to={count} duration={1600} /> customer reviews</p>
            </div>
            <div className="flex flex-wrap gap-2">{platforms.map((p) => <span key={p} className="rounded-full border border-white/15 px-4 py-2 text-sm text-jl-ivory">{p}</span>)}</div>
          </div>
        </Reveal>
        <Carousel items={publishedReviews} />
        <p className="mt-5 text-xs leading-relaxed text-jl-ivory/60">Featured feedback summaries and aggregate rating as published by JL Sand Suppliers. Individual ratings and current totals have not been independently verified.</p>
        {home && <div className="mt-8 flex justify-center"><Btn to="/reviews-faq">View All Featured Reviews &amp; FAQ</Btn></div>}
      </div>
    </section>
  )
}
