import { useEffect, useRef } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ChartColumn, Check, Droplet, Flame, House, LandPlot, Plus, ReceiptText, Smartphone, Tv, User, Wifi, X, Zap } from 'lucide-react'
import { TYPES, diffDays, placesOf, serviceOf, toDate } from './store.js'
import { useLumo } from './ctx.jsx'

export const ICONS = { luz: Zap, agua: Droplet, gas: Flame, internet: Wifi, predio: LandPlot, celular: Smartphone, tv: Tv }
const mxn = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })
export const money = (c) => mxn.format(c / 100)
const f = (o) => new Intl.DateTimeFormat('es-MX', o)
export const day = (s) => f({ day: 'numeric', month: 'short' }).format(toDate(s.slice(0, 10)))
export const fullDay = (s) => f({ day: 'numeric', month: 'short', year: 'numeric' }).format(toDate(s.slice(0, 10)))
export const monthYear = (s) => f({ month: 'long', year: 'numeric' }).format(toDate(s))
export const monthShort = (s) => f({ month: 'short' }).format(toDate(s))
export const weekday = (s) => f({ weekday: 'narrow' }).format(toDate(s)).toUpperCase()
export function dueText(due, today) {
  const n = diffDays(due, today)
  if (n < 0) return `Venció el ${day(due)}`
  return n === 0 ? 'Vence hoy' : n === 1 ? 'Vence mañana' : n <= 7 ? `Vence en ${n} días` : `Vence el ${day(due)}`
}

export function Amount({ cents, small }) {
  const [a, b] = money(cents).split('.')
  return <span className={'amount' + (small ? ' amount-s' : '')}>{a}<small>.{b}</small></span>
}
export function Button({ children, kind = 'ink', arrow = true, icon: Icon, ...p }) {
  return (
    <button type="button" className={`btn btn-${kind}${arrow ? '' : ' btn-center'}`} {...p}>
      {Icon && <Icon size={20} aria-hidden />}<span>{children}</span>
      {arrow && <i className="btn-arrow"><ArrowRight size={20} aria-hidden /></i>}
    </button>
  )
}
export const Round = ({ icon: Icon, label, tone = '', ...p }) => (
  <button type="button" className={`round ${tone}`} aria-label={label} title={label} {...p}><Icon size={20} aria-hidden /></button>
)
export function Header({ title, right, dark, fallback = '/' }) {
  const nav = useNavigate()
  const back = () => (window.history.state?.idx > 0 ? nav(-1) : nav(fallback, { replace: true }))
  return (
    <header className="head">
      <Round icon={ArrowLeft} label="Volver" tone={dark ? 'night' : ''} onClick={back} />
      {title ? <h1>{title}</h1> : <span className="grow" />}
      {right ?? <span className="round ghost" aria-hidden />}
    </header>
  )
}
export function Field({ icon: Icon, label, error, right, ...p }) {
  return (
    <div>
      <label className={'field' + (error ? ' bad' : '')}>
        {Icon && <Icon size={20} aria-hidden />}
        <span className="field-in"><small>{label}</small><input aria-invalid={!!error} {...p} /></span>
        {right}
      </label>
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  )
}
export const Switch = ({ on, onChange, label }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} className="switch" onClick={() => onChange(!on)}><i /></button>
)
export function BillRow({ bill, detail }) {
  const { s, today } = useLumo()
  const nav = useNavigate()
  const sv = serviceOf(s, bill), Icon = ICONS[sv.type], paid = bill.status === 'pagado'
  const at = paid && s.payments.find((p) => p.id === bill.paymentId)?.at
  const late = !paid && diffDays(bill.due, today) < 0
  return (
    <button type="button" className="row" onClick={() => nav(`/recibo/${bill.id}`)}>
      <i className={`dot t-${sv.type}`}><Icon size={20} aria-hidden /></i>
      <span className="row-t"><b>{TYPES[sv.type].label}</b><small className={late ? 'late' : ''}>{detail ?? (placesOf(s).length > 1 ? `${sv.name}, ` : '') + (paid ? `Pagado el ${day(at)}` : dueText(bill.due, today)).replace(/, (Pagado|Venc)/, (m) => m.toLowerCase())}</small></span>
      <span className="row-m"><b>{money(bill.amount)}</b><small>{paid ? 'Pagado' : sv.autopay ? 'Automático' : 'Por pagar'}</small></span>
    </button>
  )
}
export function PickBill({ bill, on, onToggle }) {
  const { s, today } = useLumo()
  const sv = serviceOf(s, bill), Icon = ICONS[sv.type]
  return (
    <button type="button" role="checkbox" aria-checked={on} className={'row method' + (on ? ' on' : '')} onClick={onToggle}>
      <i className={`dot t-${sv.type}`}><Icon size={20} aria-hidden /></i>
      <span className="row-t"><b>{TYPES[sv.type].label}</b><small>{sv.name}, {dueText(bill.due, today).toLowerCase()}</small></span>
      <b>{money(bill.amount)}</b><i className="radio box">{on && <Check size={14} strokeWidth={3} aria-hidden />}</i>
    </button>
  )
}
export function Sheet({ title, onClose, children, locked }) {
  const ref = useRef(null)
  const close = useRef(onClose); close.current = onClose
  useEffect(() => {
    const before = document.activeElement
    ref.current.focus()
    const key = (e) => {
      if (e.key === 'Escape' && !locked) close.current?.()
      if (e.key !== 'Tab') return
      const els = [...ref.current.querySelectorAll('button,input,select')].filter((x) => !x.disabled)
      if (!els.length) return e.preventDefault()
      const first = els[0], last = els.at(-1)
      if (e.shiftKey && [first, ref.current].includes(document.activeElement)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('keydown', key); before?.focus?.() }
  }, [locked])
  return (
    <div className="veil" onClick={(e) => e.target === e.currentTarget && !locked && onClose?.()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        {!locked && <div className="sheet-h"><h2>{title}</h2><Round icon={X} label="Cerrar" tone="soft" onClick={onClose} /></div>}
        {children}
      </div>
    </div>
  )
}
export function Nav({ dark }) {
  const items = [['/', 'Inicio', House], ['/recibos', 'Recibos', ReceiptText], ['/agregar', 'Agregar', Plus], ['/consumo', 'Consumo', ChartColumn], ['/perfil', 'Perfil', User]]
  return (
    <nav className={'nav' + (dark ? ' nav-dark' : '')} aria-label="Principal">
      {items.map(([to, label, Icon]) => (
        <NavLink key={to} to={to} end aria-label={label} className={({ isActive }) => (isActive ? 'on' : '') + (to === '/agregar' ? ' add' : '')}>
          <Icon size={20} aria-hidden /><span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
export const Curves = () => (
  <svg className="curves" viewBox="0 0 250 200" fill="none" stroke="currentColor" strokeWidth=".8" preserveAspectRatio="none" aria-hidden>
    {[...Array(9)].map((_, i) => <path key={i} d={`M${88 + i * 11} 200C${138 + i * 9} ${144 - i * 4} ${155 + i * 7} ${76 + i * 5} 250 ${i * 10 + 4}`} />)}
  </svg>
)
export const Seg = ({ value, onChange, options, dark, label }) => (
  <div className={'seg' + (dark ? ' dark' : '')} role="group" aria-label={label}>{options.map(([k, l]) => <button type="button" key={k} aria-pressed={value === k} onClick={() => onChange(k)}>{l}</button>)}</div>
)
const win = (xs, ys, w = 5, h = 5) => xs.map((x) => ys.map((y) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="1" className="b-win" />))
const BUILDINGS = {
  Casa: <><rect x="33" y="8" width="6" height="12" className="b-dk" /><path d="M10 24h32v24H10z" className="b-wall" /><path d="M26 6 48 27H4z" className="b-roof" /><rect x="21" y="33" width="10" height="15" rx="2" className="b-dk" />{win([13, 34], [31], 5, 6)}</>,
  Depa: <><path d="M4 22h18v26H4z" className="b-roof" /><path d="M18 6h26v42H18z" className="b-wall" /><path d="M16 4h30v5H16z" className="b-dk" />{win([23, 34], [14, 23, 32])}{win([8], [27, 36])}<rect x="27" y="40" width="8" height="8" className="b-dk" /></>,
  Oficina: <><path d="M30 18h16v30H30z" className="b-roof" /><path d="M8 10 32 2v46H8z" className="b-wall" /><path d="M12 15h16M12 21h16M12 27h16M12 33h16" className="b-line" />{win([36], [24, 32, 40])}<rect x="15" y="39" width="10" height="9" className="b-dk" /></>,
  Negocio: <><path d="M7 20h38v28H7z" className="b-wall" /><path d="M8 8h36l5 12H3z" className="b-roof" /><path d="M3 20h9.2v3a4.6 4.6 0 0 1-9.2 0zM21.4 20h9.2v3a4.6 4.6 0 0 1-9.2 0zM39.8 20H49v3a4.6 4.6 0 0 1-9.2 0z" className="b-roof" /><path d="M12.2 20h9.2v3a4.6 4.6 0 0 1-9.2 0zM30.6 20h9.2v3a4.6 4.6 0 0 1-9.2 0z" className="b-dk" /><rect x="11" y="31" width="16" height="11" rx="2" className="b-win" /><rect x="31" y="31" width="10" height="17" rx="2" className="b-dk" /></>,
  Otro: <><ellipse cx="26" cy="45" rx="14" ry="3.5" className="b-dk" opacity=".3" /><path d="M26 45C14 31 11 26 11 19a15 15 0 0 1 30 0c0 7-3 12-15 26z" className="b-roof" /><circle cx="26" cy="19" r="8.5" className="b-wall" /><path d="M26 14.5v9M21.5 19h9" className="b-line" /></>,
}
export const Building = ({ kind }) => <svg viewBox="0 0 52 50" aria-hidden>{BUILDINGS[kind]}</svg>
