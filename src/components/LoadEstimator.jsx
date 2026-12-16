
import { useState } from 'react'
import {
  Calculator,
  MessageCircle,
  Phone,
  CheckCircle2
} from 'lucide-react'
import { products, lorryOptions, areas, telLink } from '../config/site'
import { waLink } from '../lib/whatsapp'
import { Btn } from './ui'

export function LoadEstimator() {
  const [material, setMaterial] = useState(products[0].name)
  const [grade, setGrade] = useState(products[0].grades[0])
  const [lorry, setLorry] = useState(lorryOptions[0])
  const [loads, setLoads] = useState(2)
  const [area, setArea] = useState(areas[0])

  const selectedProduct =
    products.find((p) => p.name === material) || products[0]

  const grades = selectedProduct.grades || []

  const onMaterialChange = (val) => {
    setMaterial(val)
    const next = products.find((p) => p.name === val)
    setGrade(next?.grades?.[0] || '')
  }

  const quantityText = `${loads} ${loads === 1 ? 'Lorry' : 'Lorries'}`

  const message = [
    "Hello JL Sand Suppliers, please share today's rate for:",
    `• Material: ${material}`,
    grade ? `• Grade / Size: ${grade}` : null,
    `• Vehicle: ${lorry}`,
    `• Quantity Required: ${quantityText} (full loads)`,
    `• Delivery Area: ${area}`,
  ].filter(Boolean).join('\n')

  const selectClass =
    "mt-1.5 w-full rounded-lg border border-white/15 bg-[#050a35]/80 px-3.5 py-2.5 text-sm font-medium text-white focus:border-jl-yellow focus:outline-none"

  return (
    <div className="tilt-card relative overflow-hidden rounded-2xl border border-jl-yellow/30 bg-gradient-to-br from-[#0b1648] via-[#060d38] to-[#030720] p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] sm:p-8">

      <div
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-jl-yellow/10 blur-3xl"
        aria-hidden
      />

      <div className="relative grid gap-8 lg:grid-cols-[1.25fr_0.9fr] lg:items-center">

        <div>

          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-jl-yellow">
            <Calculator size={14} />
            Instant Rate Estimator
          </p>

          <h2 className="mt-2 font-display text-2xl uppercase text-white sm:text-3xl">
            Configure your load &amp; get today’s price
          </h2>

          <p className="mt-2 text-sm text-jl-ivory/75">
            Select your material, grade, vehicle class and Hyderabad delivery zone to prepare a pre-filled WhatsApp rate request.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">

            {/* Material */}
            <label className="block">

              <span className="text-[11px] font-bold uppercase tracking-wider text-jl-sand">
                Material
              </span>

              <select
                value={material}
                onChange={(e) => onMaterialChange(e.target.value)}
                className={selectClass}
                style={{ colorScheme: 'dark' }}
              >
                {products.map((p) => (
                  <option key={p.slug} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>

            </label>

            {/* Grade / Size */}
            <label className="block">

              <span className="text-[11px] font-bold uppercase tracking-wider text-jl-sand">
                Grade / Size
              </span>

              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className={selectClass}
                style={{ colorScheme: 'dark' }}
              >
                {grades.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>

            </label>

            {/* Lorry Class */}
            <label className="block">

              <span className="text-[11px] font-bold uppercase tracking-wider text-jl-sand">
                Lorry Class
              </span>

              <select
                value={lorry}
                onChange={(e) => setLorry(e.target.value)}
                className={selectClass}
                style={{ colorScheme: 'dark' }}
              >
                {lorryOptions.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>

            </label>

            {/* Delivery Area */}
            <label className="block">

              <span className="text-[11px] font-bold uppercase tracking-wider text-jl-sand">
                Delivery Area
              </span>

              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className={selectClass}
                style={{ colorScheme: 'dark' }}
              >
                {areas.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}

                <option value="Other Hyderabad area">
                  Other Hyderabad area
                </option>

              </select>

            </label>

            {/* Number of Lorries */}
            <label className="block sm:col-span-2">

              <span className="text-[11px] font-bold uppercase tracking-wider text-jl-sand">
                Number of Lorries Required
              </span>

              <select
                value={loads}
                onChange={(e) => setLoads(Number(e.target.value))}
                className={selectClass}
                style={{ colorScheme: 'dark' }}
              >
                {Array.from(
                  { length: 15 },
                  (_, i) => i + 1
                ).map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'Lorry' : 'Lorries'}
                  </option>
                ))}
              </select>

              <p className="mt-2 text-xs text-jl-ivory/65">
                Select how many full lorries of material you need for your site.
              </p>

            </label>

          </div>
        </div>

        {/* Live Summary Card */}
        <div className="rounded-xl border border-white/10 bg-black/35 p-5 sm:p-6">

          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-jl-yellow">
            Prepared Enquiry
          </p>

          <ul className="mt-4 space-y-2.5 text-sm text-jl-ivory/90">

            <li className="flex items-center justify-between border-b border-white/10 pb-2">

              <span className="text-white/55">
                Material
              </span>

              <strong>{material}</strong>

            </li>

            <li className="flex items-center justify-between border-b border-white/10 pb-2">

              <span className="text-white/55">
                Grade
              </span>

              <strong className="text-right">
                {grade || 'Standard'}
              </strong>

            </li>

            <li className="flex items-center justify-between border-b border-white/10 pb-2">

              <span className="text-white/55">
                Vehicle
              </span>

              <strong>{lorry}</strong>

            </li>

            <li className="flex items-center justify-between border-b border-white/10 pb-2">

              <span className="text-white/55">
                Quantity Required
              </span>

              <strong className="text-jl-yellow">
                {quantityText}
              </strong>

            </li>

            <li className="flex items-center justify-between pb-1">

              <span className="text-white/55">
                Area
              </span>

              <strong className="text-jl-yellow">
                {area}
              </strong>

            </li>

          </ul>

          <p className="mt-4 flex items-center gap-1.5 text-xs text-jl-ivory/65">

            <CheckCircle2
              size={14}
              className="shrink-0 text-jl-yellow"
            />

            Rate &amp; dispatch slot confirmed directly by call or WhatsApp.

          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">

            <Btn
              href={waLink(message)}
              variant="wa"
              icon={MessageCircle}
              className="flex-1"
            >
              Get WhatsApp Rate
            </Btn>

            <Btn
              href={telLink}
              variant="ghost"
              icon={Phone}
            >
              Call
            </Btn>

          </div>

        </div>

      </div>
    </div>
  )
}
