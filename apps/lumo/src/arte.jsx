// Ilustraciones de avisos, presupuesto, propiedades, dividir, celular y escáner.
import { useId } from 'react'

const COINS = [[30, 104], [52, 107], [74, 104], [41, 92], [64, 93], [31, 80], [53, 80], [75, 81], [42, 68], [65, 68], [32, 56], [54, 56], [74, 57]]
// Frasco de ahorro: las monedas son lo que queda libre del límite.
export function Jar({ level, over }) {
  const n = over ? 0 : Math.max(level > 0 ? 1 : 0, Math.round(level * COINS.length))
  return (
    <svg className="jar" viewBox="0 0 106 128" aria-hidden>
      <ellipse cx="53" cy="121" rx="38" ry="5" fill="#0b1533" opacity=".12" />
      <path d="M26 26h54v8c10 5 15 13 15 24v46c0 9-6 14-15 14H26c-9 0-15-5-15-14V58c0-11 5-19 15-24z" className="glass" />
      {COINS.slice(0, n).map(([x, y], i) => <g key={i} className="coin" style={{ animationDelay: `${i * 45}ms` }}><circle cx={x} cy={y} r="11" fill="#f2a516" /><circle cx={x} cy={y - 1.5} r="10" fill="#ffd25e" /><path d={`M${x} ${y - 6.5}v10M${x + 3} ${y - 4}c-5-3-8 2-3 2.700s3 5-3 2`} fill="none" stroke="#b87400" strokeWidth="1.500" strokeLinecap="round" /></g>)}
      <rect x="22" y="14" width="62" height="14" rx="6" className="lid" />
      <path d="M22 60v32" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".75" />
      {over && <path d="M66 44 56 62l12 8-12 20 9 10" fill="none" stroke="#c93f1b" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
    </svg>
  )
}
// Teléfono con campana y avisos que van llegando.
export const BellScene = ({ on }) => (
  <svg className={'bell-s' + (on ? ' on' : '')} viewBox="0 0 170 190" aria-hidden>
    <g transform="rotate(8 96 100)">
      <rect x="48" y="14" width="96" height="190" rx="20" fill="#0b1533" /><rect x="54" y="20" width="84" height="178" rx="15" fill="#2d5f97" /><rect x="82" y="25" width="28" height="7" rx="3.500" fill="#0b1533" />
      <circle className="halo" cx="96" cy="78" r="30" fill="#7ccbff" opacity=".35" />
      <g className="bell"><path d="M96 54c-13 0-20 9-20 21 0 14-5 17-7 21h54c-2-4-7-7-7-21 0-12-7-21-20-21z" fill="#ffc14d" /><path d="M88 99a8 8 0 0 0 16 0z" fill="#f2a516" /><circle cx="96" cy="52" r="4" fill="#f2a516" /></g>
    </g>
    <g className="pop a"><rect x="4" y="112" width="112" height="32" rx="14" fill="#fff" /><circle cx="21" cy="128" r="9" fill="#ffc14d" /><path d="M22 122l-5 7h4l-1 5 5-7h-4z" fill="#17123a" /><path d="M36 124h62M36 132h38" stroke="#b9c6dc" strokeWidth="4" strokeLinecap="round" /></g>
    <g className="pop b"><rect x="46" y="150" width="112" height="32" rx="14" fill="#fff" /><circle cx="63" cy="166" r="9" fill="#7fe3ea" /><path d="M63 160c4 5 5 6 5 8a5 5 0 0 1-10 0c0-2 1-3 5-8z" fill="#053c48" /><path d="M78 162h56M78 170h32" stroke="#b9c6dc" strokeWidth="4" strokeLinecap="round" /></g>
  </svg>
)
// Pastel con una rebanada por persona. Rayado: todavía no pone su parte.
export function Pie({ parts }) {
  const id = useId(), total = parts.reduce((a, p) => a + p.amount, 0) || 1, R = 62, C = 70
  let acc = 0
  const pt = (t, r) => [C + r * Math.sin(t * 2 * Math.PI), C - r * Math.cos(t * 2 * Math.PI)]
  return (
    <svg className="pie" viewBox="0 0 140 140" aria-hidden>
      <defs>{parts.map((p, i) => <pattern key={i} id={`${id}${i}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="7" height="7" fill={p.color} opacity=".25" /><rect width="3" height="7" fill={p.color} /></pattern>)}</defs>
      {parts.map((p, i) => {
        const a = acc / total, b = (acc += p.amount) / total, mid = (a + b) / 2, [dx, dy] = parts.length > 1 ? pt(mid, 4).map((v) => v - C) : [0, 0]
        if (b - a <= 0) return null
        const [x1, y1] = pt(a, R), [x2, y2] = pt(b, R), [tx, ty] = pt(mid, parts.length > 1 ? R * 0.62 : 0), fill = p.done ? p.color : `url(#${id}${i})`
        return <g key={p.name} transform={`translate(${dx} ${dy})`}>
          {b - a > 0.999 ? <circle cx={C} cy={C} r={R} fill={fill} /> : <path d={`M${C} ${C}L${x1} ${y1}A${R} ${R} 0 ${b - a > 0.5 ? 1 : 0} 1 ${x2} ${y2}Z`} fill={fill} stroke={p.color} strokeWidth="1.500" strokeLinejoin="round" />}
          {b - a > 0.06 && <><circle cx={tx} cy={ty} r="11" fill="#fff" /><text x={tx} y={ty + 4.500} textAnchor="middle" fontSize="13" fontWeight="600" fill="#0b1533">{p.name.slice(0, 1).toUpperCase()}</text></>}
        </g>
      })}
    </svg>
  )
}
// Teléfono que se vacía conforme se usan los gigas.
export function DataPhone({ ratio, children }) {
  const id = useId(), y = 24 + (1 - ratio) * 156
  return (
    <svg className="data-ph" viewBox="0 0 120 204" aria-hidden>
      <defs><clipPath id={id}><rect x="11" y="11" width="98" height="182" rx="19" /></clipPath></defs>
      <rect x="3" y="3" width="114" height="198" rx="27" className="ph-case" /><rect x="11" y="11" width="98" height="182" rx="19" className="ph-screen" />
      <g clipPath={`url(#${id})`}><path className="ph-wave w2" d={`M-90 ${y - 5}q15-9 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0V210H-90z`} /><path className="ph-wave" d={`M-60 ${y}q15 9 30 0t30 0 30 0 30 0 30 0 30 0 30 0V210H-60z`} /></g>
      <rect x="45" y="17" width="30" height="8" rx="4" className="ph-case" />{children}
    </svg>
  )
}
// Recibo con el haz del lector.
export const ScanArt = () => (
  <svg className="scan-art" viewBox="0 0 120 130" aria-hidden>
    <g transform="rotate(7 60 65)"><path d="M20 8h74v106l-9.300-7-9.200 7-9.300-7-9.200 7-9.300-7-9.200 7-9.300-7L20 114z" fill="#fff" /><circle cx="36" cy="25" r="8" fill="#ffc14d" /><path d="M50 22h34M50 29h20M29 43h56M29 51h40" stroke="#c3d0e4" strokeWidth="4" strokeLinecap="round" />
      <path d="M30 64v28M34 64v28M40 64v28M43 64v28M50 64v28M56 64v28M59 64v28M66 64v28M70 64v28M76 64v28M80 64v28M84 64v28" stroke="#0b1533" strokeWidth="2.200" /></g>
    <rect className="beam" x="8" y="62" width="104" height="4" rx="2" fill="#7ccbff" />
    <path d="M6 30V14a8 8 0 0 1 8-8h14M92 6h14a8 8 0 0 1 8 8v16M114 100v16a8 8 0 0 1-8 8H92M28 124H14a8 8 0 0 1-8-8v-16" fill="none" stroke="#7ccbff" strokeWidth="4" strokeLinecap="round" />
  </svg>
)
// Miniatura de la app para elegir tema.
export const MiniApp = ({ kind }) => {
  const side = (dark) => <><rect width="60" height="78" fill={dark ? '#0b1020' : '#eff3f8'} /><rect x="6" y="8" width="48" height="24" rx="7" fill={dark ? '#2a6595' : '#7ccbff'} /><rect x="6" y="37" width="48" height="10" rx="5" fill={dark ? '#232e4d' : '#fff'} /><rect x="6" y="51" width="48" height="10" rx="5" fill={dark ? '#232e4d' : '#fff'} /><rect x="6" y="66" width="48" height="9" rx="4.500" fill={dark ? '#2b3d6e' : '#0b1533'} /></>
  return <svg className="mini-a" viewBox="0 0 60 78" aria-hidden>{side(kind === 'dark')}{kind === 'auto' && <g style={{ clipPath: 'polygon(100% 0,100% 100%,0 100%)' }}>{side(true)}</g>}</svg>
}
