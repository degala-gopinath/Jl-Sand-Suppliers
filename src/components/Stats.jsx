import { CalendarCheck, Star, MessageSquareQuote, Layers, Wrench, MapPin } from 'lucide-react'
import { business, products, services, areas, reviewSummary } from '../config/site'
import { CountUp } from './Cinematic'
import { Heading, Reveal, Tilt, Backdrop } from './ui'

/*
  Animated counters. Every value comes from src/config/site.js — nothing here is invented:
  founding year, the published rating and review count, and the number of materials,
  services and listed delivery areas the site already shows.
*/
export const statItems = [
  { key: 'since', Icon: CalendarCheck, to: business.since, from: business.since - 20, label: 'Serving Hyderabad since', note: 'Established' },
  { key: 'rating', Icon: Star, to: reviewSummary.rating, decimals: 1, suffix: ' / 5', label: 'Published customer rating', note: reviewSummary.platforms.join(' · ') },
  { key: 'reviews', Icon: MessageSquareQuote, to: reviewSummary.count, label: 'Published customer reviews', note: 'As published by JL Sand Suppliers' },
  { key: 'materials', Icon: Layers, to: products.length, label: 'Material categories', note: 'Sand, aggregates, bricks & fill' },
  { key: 'services', Icon: Wrench, to: services.length, label: 'Supply services', note: 'Homes to apartment projects' },
  { key: 'areas', Icon: MapPin, to: areas.length, label: 'Listed delivery areas', note: 'Hyderabad · Secunderabad · Cyberabad' },
]

export default function Stats({ only, title = 'JL Sand Suppliers in numbers', eyebrow = 'At a glance', light = false }) {
  const items = only ? statItems.filter((s) => only.includes(s.key)) : statItems
  return (
    <section className={`stats relative isolate overflow-hidden py-20 ${light ? 'bg-jl-ivory' : 'bg-[#FFFDF8]'}`} aria-labelledby="stats-title">
      {!light && <Backdrop />}
      <div className="mx-auto max-w-7xl px-5">
        <div id="stats-title"><Heading center dark={light} eyebrow={eyebrow} title={title} /></div>
        <ul className={`grid gap-5 sm:grid-cols-2 ${items.length > 4 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
          {items.map(({ key, Icon, to, from, decimals, suffix, label, note }, i) => (
            <Reveal as="li" key={key} variant={['rise', 'flipX', 'depth'][i % 3]} delay={(i % 3) * 0.09} className="h-full">
              <Tilt className="h-full rounded-2xl" tilt={7}>
                <div className={`stat-card card-cine flex h-full items-center gap-5 rounded-2xl border p-6 ${light ? 'border-jl-black/10 bg-white' : 'border-jl-primary/20 bg-white'}`}>
                  <span className="stat-icon grid h-14 w-14 shrink-0 place-items-center rounded-xl" aria-hidden="true"><Icon size={26} /></span>
                  <div className="min-w-0">
                    <p className={`stat-num font-display text-4xl leading-none tabular-nums sm:text-5xl ${light ? 'text-jl-black' : 'text-[#A87817]'}`}>
                      <CountUp to={to} from={from ?? 0} decimals={decimals ?? 0} suffix={suffix ?? ''} delay={(i % 3) * 120} />
                    </p>
                    <p className={`mt-2 text-sm font-bold uppercase tracking-wider ${light ? 'text-jl-black' : 'text-jl-secondary'}`}>{label}</p>
                    <p className={`mt-0.5 text-xs ${light ? 'text-jl-char/70' : 'text-jl-secondary/60'}`}>{note}</p>
                  </div>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </ul>
        {items.some((s) => s.key === 'rating' || s.key === 'reviews') && (
          <p className={`mt-5 text-center text-xs ${light ? 'text-jl-char/60' : 'text-jl-secondary/60'}`}>Rating and review count as published by JL Sand Suppliers; not independently verified.</p>
        )}
      </div>
    </section>
  )
}
