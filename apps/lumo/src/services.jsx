// Apartado de cada servicio: mismo esqueleto, ambiente y herramientas propias.
import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { CalendarDays, Check, ChevronRight, Droplets, Gauge, Lightbulb, Minus, Plus, Refrigerator, Repeat, Router, ShowerHead, Timer, Tv, WashingMachine } from 'lucide-react'
import { TYPES, addDays, charge, dailyUsage, dayStats, historyOf, inPlace, setAnnual } from './store.js'
import { useLumo } from './ctx.jsx'
import { DataPlan, TvTools } from './extras.jsx'
import { BillRow, Button, Header, ICONS, Switch, day, dueText, money, monthShort, weekday } from './ui.jsx'

export const DARK = ['luz', 'internet', 'gas', 'tv']

// ---- ilustraciones ----
const Lamp = ({ r }) => (
  <svg viewBox="0 0 390 300" aria-hidden>
    <defs><radialGradient id="glow"><stop stopColor="#ffd27a" stopOpacity=".95" /><stop offset=".35" stopColor="#ffb52e" stopOpacity=".4" /><stop offset="1" stopColor="#ffb52e" stopOpacity="0" /></radialGradient></defs>
    {[[40, 60], [92, 24], [150, 74], [28, 150], [212, 34], [120, 120], [362, 28], [374, 190]].map(([x, y], i) => <circle key={x} className="twinkle" style={{ animationDelay: `${i * 0.4}s` }} cx={x} cy={y} r={i % 3 ? 1.2 : 2} fill="#fff" />)}
    <circle className="breathe" cx="292" cy="158" r={90 + 60 * r} fill="url(#glow)" />
    <path d="M292 0V92" stroke="#8d7fd0" strokeWidth="3" /><rect x="279" y="90" width="26" height="24" rx="6" fill="#8d7fd0" />
    <circle cx="292" cy="158" r="46" fill="#ffe9bd" fillOpacity=".3" stroke="#fff3d6" strokeWidth="2" />
    <path d="M276 116l6 48 5-14 5 14 5-14 5 14 6-48" fill="none" stroke="#ffd27a" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
  </svg>
)
const wave = (y, a) => `M0 ${y}${[...Array(8)].map((_, i) => `q48.75 ${i % 2 ? a : -a} 97.5 0`).join('')}V300H0Z`
const Water = ({ r }) => {
  const y = 262 - 120 * r
  return (
    <svg viewBox="0 0 390 300" preserveAspectRatio="none" aria-hidden>
      <path className="flow slow" d={wave(y - 12, 14)} fill="#fff" fillOpacity=".3" /><path className="flow" d={wave(y, 11)} fill="#0f8ba3" fillOpacity=".5" /><path className="flow slow" d={wave(y + 22, 9)} fill="#0a6d84" fillOpacity=".55" />
      {[[300, 0], [330, 1.4], [350, 2.3], [270, 3]].map(([x, d]) => <circle key={x} className="bubble" style={{ animationDelay: `${d}s` }} cx={x} cy="290" r="5" fill="#fff" fillOpacity=".55" />)}
    </svg>
  )
}
const Signal = () => (
  <svg viewBox="0 0 390 300" aria-hidden>
    {[44, 84, 124, 164, 204].map((q, i) => <circle key={q} className="ring" style={{ animationDelay: `${i * 0.35}s` }} cx="306" cy="170" r={q} fill="none" stroke="#b9a2ff" strokeWidth="1.5" />)}
    {[[306, 86, '#7fe3ea'], [232, 130, '#ffb3c2'], [360, 60, '#fff'], [226, 226, '#ffc14d']].map(([x, y, c]) => <g key={x}><path d={`M306 170L${x} ${y}`} stroke="#b9a2ff" strokeOpacity=".5" strokeDasharray="3 5" /><circle cx={x} cy={y} r="7" fill={c} /></g>)}
    <circle cx="306" cy="170" r="27" fill="#b9a2ff" /><path d="M294 168a17 17 0 0 1 24 0M299 174a10 10 0 0 1 14 0M306 180h.01" stroke="#1f1147" strokeWidth="3" strokeLinecap="round" fill="none" />
  </svg>
)
const Lot = () => (
  <svg viewBox="0 0 390 300" aria-hidden>
    <g transform="translate(286 172) scale(1 .56) rotate(45)">
      <rect x="-150" y="-150" width="330" height="330" fill="#a9d588" />
      {[-140, -60, 40, 120].map((x) => [-140, -60, 40, 120].map((y) => x === -60 && y === -60 ? null : <rect key={`${x}${y}`} x={x} y={y} width="70" height="70" rx="4" fill={(x + y) % 3 ? '#c6e6ab' : '#bbdf9d'} stroke="#7fb35f" />))}
      <path d="M25 -150V180M-150 25H180" stroke="#f5faee" strokeWidth="24" /><path d="M25 -150V180M-150 25H180" stroke="#a9b89c" strokeWidth="1.5" strokeDasharray="9 9" />
      <rect className="lot" x="-62" y="-62" width="74" height="74" rx="5" fill="#fff" stroke="#2c6b35" strokeWidth="4" />
    </g>
    <g transform="translate(286 143)"><path d="M-30 0V-30L0 -16V16Z" fill="#f7d9a0" /><path d="M30 0V-30L0 -16V16Z" fill="#e5b96e" /><path d="M-35 -28L-3 -56L5 -12L0 -10Z" fill="#c9573a" /><path d="M35 -28L-3 -56L0 -10Z" fill="#a9432b" /><path d="M-22 -8v-10l9 4v10zM9 8v-17l10 -5v17z" fill="#17381b" fillOpacity=".7" /></g>
    {[[196, 190], [214, 214], [366, 128], [350, 232]].map(([x, y]) => <g key={x}><path d={`M${x} ${y}v14`} stroke="#6d4b2a" strokeWidth="3" /><circle cx={x} cy={y - 5} r="12" fill="#4d9247" /></g>)}
  </svg>
)
const Fire = ({ r }) => (
  <svg viewBox="0 0 390 300" aria-hidden>
    <g transform={`translate(290 262) scale(${0.75 + 0.4 * r})`}><g className="flicker">
      <path d="M0 0C-62 0-78-44-62-84C-52-108-34-112-38-150C-8-136 6-112 4-86C16-94 20-106 18-120C52-94 70-64 62-38C56-14 34 0 0 0Z" fill="#ff8a3d" /><path d="M0 0C-38 0-50-30-38-56C-30-72-16-78-16-100C6-86 14-70 10-52C20-56 24-62 24-72C42-50 44-32 36-18C28-6 16 0 0 0Z" fill="#ffc371" /><path d="M0 0C-20 0-26-16-18-30C-12-40-4-44-4-56C12-44 24-26 18-12C14-4 8 0 0 0Z" fill="#8fd0ff" />
    </g></g>
    <path d="M210 270H370" stroke="#ffb37a" strokeWidth="8" strokeLinecap="round" />
  </svg>
)
const Phone = () => (
  <svg viewBox="0 0 390 300" aria-hidden><g transform="rotate(12 300 160)"><rect x="246" y="60" width="108" height="206" rx="20" fill="#4a0a1c" /><rect x="253" y="67" width="94" height="192" rx="14" fill="#fff" />
    {[[90, 54, '#ffb3c2'], [124, 40, '#ffd9e1'], [172, 58, '#ff8fa6'], [206, 34, '#ffd9e1']].map(([y, w, c], i) => <rect key={y} className="msg" style={{ animationDelay: `${i * 0.6}s` }} x={i % 2 ? 338 - w : 262} y={y} width={w} height="24" rx="12" fill={c} />)}</g></svg>
)
const Screen = () => (
  <svg viewBox="0 0 390 300" aria-hidden><rect x="196" y="82" width="176" height="110" rx="12" fill="#0a1016" stroke="#7fe0c3" strokeWidth="2" /><path d="M250 214h68M284 192v22" stroke="#7fe0c3" strokeWidth="4" strokeLinecap="round" />
    {['#ff6b6b', '#ffc14d', '#7fe0c3', '#6bb6ff', '#b9a2ff'].map((c, i) => <rect key={c} className="band" style={{ animationDelay: `${i * 0.2}s` }} x={206 + i * 32} y="92" width="28" height="90" rx="4" fill={c} />)}</svg>
)
const SCENES = { luz: Lamp, agua: Water, internet: Signal, predio: Lot, gas: Fire, celular: Phone, tv: Screen }
export const Scene = ({ type, ratio = 0.5 }) => { const C = SCENES[type]; return <div className={`scene scene-${type}`}><C r={Math.max(0, Math.min(1, ratio))} /></div> }

// ---- tarjetas de inicio ----
export function ServiceStrip() {
  const s = inPlace(useLumo().s)
  const nav = useNavigate()
  return <div className="strip">{s.services.map((v) => { const Icon = ICONS[v.type]; return (
    <button type="button" key={v.id} className={`svc t-${v.type}`} onClick={() => nav(`/servicio/${v.id}`)}><Scene type={v.type} /><i><Icon size={18} aria-hidden /></i><span><b>{TYPES[v.type].label}</b><small>{v.name}</small></span></button>) })}</div>
}

// ---- herramientas por servicio ----
function Week({ data, today, show, title }) {
  const dates = [...Array(7)].map((_, i) => addDays(today, i - 6)).filter((d) => data.has(d))
  const [pick, setPick] = useState(today)
  const max = Math.max(...dates.map((d) => data.get(d).value)), cur = data.get(pick)
  return (
    <section className="box-t"><div className="between"><h2>{title}</h2>{cur && <small>{day(pick)}: {money(cur.cost)} aprox.</small>}</div>
      <div className="week-bars">{dates.map((d) => <button type="button" key={d} aria-pressed={d === pick} aria-label={`${day(d)}: ${show(data.get(d).value)}`} onClick={() => setPick(d)}><small>{show(data.get(d).value, true)}</small><i style={{ height: `${26 + (data.get(d).value / max) * 62}px` }} /><span>{weekday(d)}</span></button>)}</div></section>
  )
}
function Devices({ perDay }) {
  const list = [['Refrigerador', 0.34, Refrigerator], ['Lavadora', 0.22, WashingMachine], ['Televisión', 0.18, Tv], ['Focos', 0.14, Lightbulb]]
  return <section className="box-t"><h2>Qué gasta más en casa</h2><ul className="uses">{list.map(([n, p, Icon]) => <li key={n}><Icon size={20} aria-hidden /><span>{n}</span><i><u style={{ width: `${p * 260}%` }} /></i><b>{(perDay * p).toFixed(1)} kWh</b></li>)}</ul><small className="note">Reparto de ejemplo por día. El 12% restante son otros aparatos.</small></section>
}
function WaterGoal({ sid, data, today, avg }) {
  const { s, set } = useLumo()
  const goal = s.goals?.[sid] ?? Math.max(50, Math.round(avg / 50) * 50)
  const step = (n) => set((x) => ({ ...x, goals: { ...x.goals, [sid]: Math.max(50, Math.min(5000, goal + n)) } }))
  const days = [...data].filter(([d]) => d.slice(0, 7) === today.slice(0, 7)), ok = days.filter(([, v]) => v.value * 1000 <= goal).length
  const now = Math.round((data.get(today)?.value ?? 0) * 1000), diff = goal - now
  return <section className="box-t"><h2>Tu meta diaria</h2>
    <div className="stepper"><button type="button" aria-label="Bajar 50 litros" disabled={goal <= 50} onClick={() => step(-50)}><Minus size={20} /></button><b aria-live="polite">{goal} <small>litros</small></b><button type="button" aria-label="Subir 50 litros" onClick={() => step(50)}><Plus size={20} /></button></div>
    <div className="meter"><i className={diff < 0 ? 'over' : ''} style={{ width: `${Math.min(100, (now / goal) * 100)}%` }} /></div>
    <p>{diff >= 0 ? `Hoy te quedan ${diff} litros.` : `Hoy te pasaste por ${-diff} litros.`} Este mes cumpliste {ok} de {days.length} días.</p></section>
}
const WaterFacts = ({ litres }) => <div className="facts"><div className="box-t"><Droplets size={22} aria-hidden /><b>{Math.round(litres / 20)}</b><small>garrafones de 20 litros usaste hoy</small></div><div className="box-t"><ShowerHead size={22} aria-hidden /><b>{Math.round(litres / 10)} min</b><small>de regadera equivalen a lo de hoy</small></div></div>

function SpeedTest() {
  const plan = 200
  const [run, setRun] = useState(0) // 0 sin medir, 1 midiendo, 2 listo
  const [v, setV] = useState(0)
  const [res, setRes] = useState(null)
  useEffect(() => {
    if (run !== 1) return
    const end = 165 + Math.round(Math.random() * 40), t0 = Date.now()
    const t = setInterval(() => {
      const p = Math.min(1, (Date.now() - t0) / 2600)
      setV(Math.round(end * (1 - (1 - p) ** 3) * (p < 1 ? 0.95 + Math.random() * 0.05 : 1)))
      if (p === 1) { clearInterval(t); setRes({ up: Math.round(end * 0.46), ping: 8 + Math.round(Math.random() * 9) }); setRun(2) }
    }, 60)
    return () => clearInterval(t)
  }, [run])
  return <section className="box-t center"><h2>Velocidad de tu internet</h2>
    <div className="gauge"><svg viewBox="0 0 200 112" aria-hidden><path d="M14 104a86 86 0 0 1 172 0" pathLength="100" /><path className="val" d="M14 104a86 86 0 0 1 172 0" pathLength="100" strokeDasharray={`${Math.min(100, (v / 250) * 100)} 200`} /></svg><p aria-live={run === 2 ? 'polite' : 'off'}><b>{v}</b><small>Mbps de bajada</small></p></div>
    <dl className="trio"><div><dd>{res ? `${res.up} Mbps` : '–'}</dd><dt>Subida</dt></div><div><dd>{res ? `${res.ping} ms` : '–'}</dd><dt>Respuesta</dt></div><div><dd>{plan} Mbps</dd><dt>Tu plan</dt></div></dl>
    <Button kind="theme" disabled={run === 1} onClick={() => { setRes(null); setRun(1) }}>{run === 1 ? 'Midiendo' : run === 2 ? 'Medir otra vez' : 'Medir velocidad'}</Button>
    {run === 2 && <p>{v >= plan * 0.9 ? 'Recibes lo que pagas.' : `Recibes ${Math.round((v / plan) * 100)}% de lo contratado. Acércate al módem y repite la medición.`}</p>}
    <small className="note">Medición simulada: no revisa tu conexión real.</small></section>
}
function PredioTools({ bill, service, bills }) {
  const { set } = useLumo()
  const one = charge('predio').amount, year = charge('predio', null, true).amount
  const opts = [[false, 'Este bimestre', 'Pagas cada dos meses', one], [true, 'Un año completo', `6 bimestres, ahorras ${money(one * 6 - year)}`, year]]
  return <>
    {bill && <section className="box-t"><h2>Elige cómo pagar</h2><div className="stack" role="radiogroup" aria-label="Forma de pago del predio">{opts.map(([a, t, d, m]) => { const on = !!bill.annual === a; return <button type="button" role="radio" aria-checked={on} key={t} className={'opt' + (on ? ' on' : '')} onClick={() => set((x) => setAnnual(x, bill.id, a))}><i className="radio">{on && <Check size={14} strokeWidth={3} aria-hidden />}</i><span><b>{t}</b><small>{d}</small></span><b>{money(m)}</b></button> })}</div></section>}
    <section className="box-t"><h2>Tus últimos bimestres</h2><ol className="bims">{bills.slice(-6).map((b) => <li key={b.id} className={b.status === 'pagado' ? 'bim-on' : ''}><i>{b.status === 'pagado' ? <Check size={16} strokeWidth={3} aria-hidden /> : <Timer size={16} aria-hidden />}</i><small>{monthShort(b.due)}</small><span className="sr">{b.status}</span></li>)}</ol></section>
    <section className="box-t"><h2>Tu propiedad</h2><dl className="lines"><div><dt>Clave catastral</dt><dd>{service.account.replace(/(\d{3})(?=\d)/g, '$1-')}</dd></div><div><dt>Terreno</dt><dd>140 m²</dd></div><div><dt>Construcción</dt><dd>96 m²</dd></div><div><dt>Uso</dt><dd>Habitacional</dd></div></dl><small className="note">Datos de ejemplo.</small></section>
  </>
}

// ---- pantalla ----
export function Service() {
  const { id } = useParams()
  const { s, set, today } = useLumo()
  const nav = useNavigate()
  const v = s.services.find((x) => x.id === id), t = v && TYPES[v.type]
  const data = useMemo(() => (t?.unit ? dailyUsage(s, id, today) : new Map()), [s, id, today, t])
  if (!v) return <Navigate to="/" replace />
  const bills = historyOf(s, id), bill = bills.find((b) => b.status === 'pendiente'), paid = bills.filter((b) => b.status === 'pagado').reverse()
  const { value: now, avg, diff } = dayStats(data, today)
  const water = v.type === 'agua'
  const show = (x, short) => (water ? `${Math.round(x * 1000)}${short ? '' : ' litros'}` : `${x.toFixed(v.type === 'luz' ? 1 : 2)}${short ? '' : ` ${t.unit}`}`)
  const big = t.unit ? [show(now, true), water ? 'litros hoy' : `${t.unit} hoy`]
    : v.type === 'internet' ? ['200', 'Mbps contratados'] : v.type === 'predio' ? ['140', 'm² de terreno'] : [money(bills.at(-1).amount).split('.')[0], 'al mes']
  const line = t.unit ? (diff === 0 ? 'Igual que tu promedio diario' : `${Math.abs(diff)}% ${diff < 0 ? 'menos' : 'más'} que tu promedio`) : bill ? dueText(bill.due, today) : 'Estás al corriente'
  return (
    <main className={`screen service t-${v.type}`}>
      <div className="svc-hero"><Scene type={v.type} ratio={avg ? now / avg / 2 : 0.5} /><Header />
        <h1>{t.label}</h1><p>{v.name}</p><div className="svc-big"><b>{big[0]}</b><span>{big[1]}</span></div><span className="pill">{line}</span></div>
      <div className="svc-body">
        {bill ? <section className="box-t pay-box"><div className="between"><span><small>{dueText(bill.due, today)}</small><b className="sum">{money(bill.amount)}</b></span><button type="button" className="link" onClick={() => nav(`/recibo/${bill.id}`)}>Ver recibo</button></div><Button kind="theme" onClick={() => nav(`/pagar/${bill.id}`)}>Pagar {t.label === 'TV' ? 'TV' : t.label.toLowerCase()}</Button></section>
          : <section className="box-t okay"><i><Check size={22} aria-hidden /></i><span><b>Estás al corriente</b><small>Te avisaremos cuando llegue el próximo recibo.</small></span></section>}
        {v.type === 'predio' && <PredioTools bill={bill} service={v} bills={bills} />}
        {v.type === 'internet' && <SpeedTest />}
        {v.type === 'celular' && <DataPlan sid={id} />}
        {v.type === 'tv' && <TvTools sid={id} plan={bills.at(-1).amount} />}
        {t.unit && data.size > 0 && <Week data={data} today={today} show={show} title="Últimos 7 días" />}
        {water && data.size > 0 && <><WaterGoal sid={id} data={data} today={today} avg={avg * 1000} /><WaterFacts litres={now * 1000} /></>}
        {v.type === 'luz' && data.size > 0 && <Devices perDay={avg} />}
        {t.unit && <button type="button" className="box-t go" onClick={() => nav(`/consumo?servicio=${id}&vista=calendario`)}><CalendarDays size={22} aria-hidden /><span><b>Calendario de consumo</b><small>Revisa cualquier día del año</small></span><ChevronRight size={20} aria-hidden /></button>}
        {v.type === 'internet' && <section className="box-t okay"><i><Router size={22} aria-hidden /></i><span><b>Módem encendido</b><small>Estado de ejemplo</small></span></section>}
        <section className="box-t go"><Repeat size={22} aria-hidden /><span><b>Pago automático</b><small>Un día antes del vencimiento</small></span><Switch on={v.autopay} label={`Pago automático de ${t.label}`} onChange={(on) => set((x) => ({ ...x, services: x.services.map((y) => (y.id === id ? { ...y, autopay: on } : y)) }))} /></section>
        {paid.length > 0 && <><h2 className="title">Pagos anteriores</h2><div className="stack">{paid.slice(0, 3).map((b) => <BillRow key={b.id} bill={b} />)}</div></>}
      </div>
    </main>
  )
}
