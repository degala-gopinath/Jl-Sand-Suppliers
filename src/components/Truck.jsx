import { useId } from 'react'

/* Original side-view tipper lorry, drawn in SVG (faces right).
   Wheels spin with CSS while `.is-driving` is on the wrapper. */
export function Truck({ className = '', style, beam = false, load = true, label = 'JL SAND SUPPLIERS', driving = true, flip = false }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <div className={`truck ${driving ? 'is-driving' : ''} ${flip ? 'truck--flip' : ''} ${className}`} style={style} aria-hidden>
      <svg viewBox="0 0 380 160" className="block h-auto w-full overflow-visible">
        <defs>
          <linearGradient id={`tk-cab-${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe08a" /><stop offset=".45" stopColor="#F5C542" /><stop offset="1" stopColor="#c48a00" />
          </linearGradient>
          <linearGradient id={`tk-bed-${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1d2a6b" /><stop offset="1" stopColor="#070d3a" />
          </linearGradient>
          <linearGradient id={`tk-glass-${u}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#9fd3ff" /><stop offset=".55" stopColor="#264a85" /><stop offset="1" stopColor="#0c1b44" />
          </linearGradient>
          <linearGradient id={`tk-sand-${u}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f0d39f" /><stop offset="1" stopColor="#b58d55" />
          </linearGradient>
          <radialGradient id={`tk-beam-${u}`} cx="0" cy=".5" r="1">
            <stop offset="0" stopColor="#fff6cf" stopOpacity=".85" /><stop offset="1" stopColor="#fff6cf" stopOpacity="0" />
          </radialGradient>
        </defs>
        {beam && <path d="M352 92 L520 60 L520 130 Z" fill={`url(#tk-beam-${u})`} className="truck-beam" />}
        {/* ground shadow */}
        <ellipse cx="190" cy="150" rx="175" ry="7" fill="#000" opacity=".35" />
        {/* chassis */}
        <rect x="34" y="110" width="306" height="11" rx="3" fill="#101318" />
        {/* tipper body */}
        {load && <path d="M40 56 Q 90 22 140 30 Q 190 20 232 52 Z" fill={`url(#tk-sand-${u})`} />}
        <path d="M30 52 H238 L230 110 H40 Z" fill={`url(#tk-bed-${u})`} stroke="#F5C542" strokeWidth="2" />
        <path d="M44 66 H226 M46 84 H224" stroke="#F5C542" strokeOpacity=".35" strokeWidth="2" />
        <text x="134" y="100" textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight="900" fontSize="14" letterSpacing="1.5" fill="#F5C542">{label}</text>
        {/* hydraulic ram */}
        <path d="M236 106 L246 70" stroke="#6b7280" strokeWidth="5" strokeLinecap="round" />
        {/* cab */}
        <path d="M244 112 V50 Q244 38 257 38 H306 Q314 38 319 45 L344 78 Q352 80 352 90 V112 Z" fill={`url(#tk-cab-${u})`} stroke="#8a6200" strokeWidth="1.5" />
        <path d="M258 46 H302 Q306 46 309 50 L330 78 H258 Z" fill={`url(#tk-glass-${u})`} />
        <path d="M262 50 L282 50 L270 74 L262 74 Z" fill="#fff" opacity=".22" />
        <path d="M286 80 V110" stroke="#8a6200" strokeWidth="1.5" />
        <rect x="292" y="86" width="14" height="3" rx="1.5" fill="#5c4100" />
        <rect x="244" y="40" width="5" height="70" fill="#d99f00" />
        {/* mirror + exhaust */}
        <path d="M330 56 L338 52 V70" stroke="#222" strokeWidth="3" fill="none" />
        <rect x="248" y="18" width="6" height="22" rx="2" fill="#4b5563" />
        {/* bumper + headlight */}
        <rect x="340" y="104" width="16" height="10" rx="2" fill="#2a2f38" />
        <rect x="346" y="84" width="8" height="10" rx="2" fill="#fff7d6" className="truck-light" />
        <rect x="344" y="96" width="9" height="4" rx="1" fill="#ff8a00" />
        {/* wheels */}
        {[88, 140, 306].map((cx) => (
          <g key={cx} transform={`translate(${cx} 128)`}>
            <circle r="21" fill="#0b0d10" />
            <circle r="20" fill="none" stroke="#2b2f36" strokeWidth="3" />
            <g className="truck-wheel">
              <circle r="11" fill="#9aa1ab" />
              <circle r="11" fill="none" stroke="#5b616b" strokeWidth="2" />
              {[0, 72, 144, 216, 288].map((a) => <circle key={a} r="1.8" cx={7 * Math.cos(a * Math.PI / 180)} cy={7 * Math.sin(a * Math.PI / 180)} fill="#30343b" />)}
              <rect x="-1.5" y="-11" width="3" height="7" fill="#F5C542" />
              <circle r="3" fill="#30343b" />
            </g>
          </g>
        ))}
        {/* mudguards */}
        <path d="M60 110 Q 88 84 116 110 M112 110 Q 140 84 168 110" stroke="#F5C542" strokeWidth="4" fill="none" />
        <path d="M280 112 Q 306 86 332 112" stroke="#8a6200" strokeWidth="4" fill="none" />
        {/* exhaust puffs */}
        <g className="truck-smoke">
          <circle cx="251" cy="12" r="6" /><circle cx="244" cy="4" r="8" /><circle cx="234" cy="-6" r="10" />
        </g>
      </svg>
      <span className="truck-dust" />
    </div>
  )
}
