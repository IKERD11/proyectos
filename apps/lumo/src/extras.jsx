// Avisos, presupuesto, propiedades, dividir gastos, celular, TV y escáner.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Baby, BellRing, CalendarClock, Check, ChefHat, ChevronRight, Clapperboard, Droplets, Drama, HandCoins, ImageUp, Landmark, Minus, Music, Newspaper, PiggyBank, Plus, Share, Star, TriangleAlert, Trophy, UserPlus, Wallet, X } from 'lucide-react'
import { TYPES, addDays, addPerson, budgetOf, dataUsage, inPlace, pending, placesOf, readCode, removePerson, serviceOf, setPart, splitOf, togglePaid, usageAlerts } from './store.js'
import { BellScene, DataPhone, Jar, MiniApp, Pie } from './arte.jsx'
import { inbox, noticesOn, usageNotice } from './avisos.js'
import { useLumo } from './ctx.jsx'
import { askNotify, isNative, notifyNow, shareText } from './native.js'
import { Amount, Building, Button, Field, Header, ICONS, Seg, Sheet, Switch, day, money, weekday } from './ui.jsx'

const plain = (t) => (t === 'tv' ? 'TV' : TYPES[t].label.toLowerCase())
const NOTICE_ICON = { vence: CalendarClock, uso: Droplets, tope: PiggyBank, debe: HandCoins }

// ---- propiedades ----
export function PlaceBar() {
  const { s, set } = useLumo()
  const nav = useNavigate()
  const places = placesOf(s), one = places.length < 2, now = one ? places[0] : places.includes(s.place) ? s.place : null
  const owe = (p) => pending(inPlace({ ...s, place: p })).reduce((a, b) => a + b.amount, 0)
  const Item = ({ value, label, i, children }) => { const m = owe(value); return <button type="button" className={`place p${i % 4}`} aria-pressed={now === value} onClick={() => set({ place: one ? null : value })}><span className="place-a">{children}</span><b>{label}</b><small>{m ? `${money(m)} por pagar` : 'Al corriente'}</small></button> }
  return (
    <div className="place-bar" role="group" aria-label="Propiedad">
      {!one && <Item value={null} label="Todas" i={3}>{places.slice(0, 3).map((p) => <Building key={p} kind={kindOf(p)} />)}</Item>}
      {places.map((p, i) => <Item key={p} value={p} label={p} i={i}><Building kind={kindOf(p)} /></Item>)}
      <button type="button" className="plus" onClick={() => nav('/agregar?lugar=nuevo')}><i><Plus size={22} aria-hidden /></i>Agregar propiedad</button>
    </div>
  )
}
const kindOf = (p) => ['Casa', 'Depa', 'Oficina', 'Negocio'].find((k) => p.toLowerCase().startsWith(k.toLowerCase())) ?? 'Otro'

// ---- alerta de consumo en Inicio ----
export function UsageAlert() {
  const { s, set, today } = useLumo()
  const nav = useNavigate()
  const list = useMemo(() => usageAlerts(s, today).map((x) => usageNotice(s, today, x)).filter((n) => !s.seen.includes(`x-${n.id}`)), [s, today])
  const n = list[0]
  if (!n) return null
  const Icon = ICONS[n.type]
  return (
    <section className={`usage-alert t-${n.type}`}>
      <button type="button" onClick={() => nav(n.path)}><i><Icon size={22} aria-hidden /></i><span><b>Hoy usaste {n.title}</b><small>{n.body}</small></span></button>
      <button type="button" className="x" aria-label="Ocultar esta alerta" onClick={() => set((x) => ({ ...x, seen: [...x.seen, `x-${n.id}`] }))}><X size={18} aria-hidden /></button>
    </section>
  )
}

// ---- presupuesto ----
export function BudgetCard() {
  const { s, today } = useLumo()
  const [edit, setEdit] = useState(false)
  const b = budgetOf(s, today), over = b.limit != null && b.left < 0
  const base = Math.max(b.limit ?? 0, b.spent + b.toPay, 1)
  return <>
    <section className={'budget' + (over ? ' over' : '')}><Jar level={b.limit ? b.left / b.limit : 0.35} over={over} />
      <h2>Presupuesto del mes</h2>
      {b.limit == null ? <p className="budget-i">Pon un límite y te decimos cuánto llevas y cuánto te falta por pagar.</p> : <>
        <p className="budget-n"><b>{money(Math.abs(b.left))}</b><span>{over ? 'arriba de tu límite' : 'te quedan libres'}</span></p>
        <div className="budget-bar" role="img" aria-label={`Llevas ${money(b.spent)} y te falta pagar ${money(b.toPay)} de un límite de ${money(b.limit)}`}><i style={{ width: `${(b.spent / base) * 100}%` }} /><u style={{ width: `${(b.toPay / base) * 100}%` }} />{over && <s style={{ left: `${(b.limit / base) * 100}%` }} />}</div>
        <dl><div><dt><i />Llevas</dt><dd>{money(b.spent)}</dd></div><div><dt><i className="p" />Te falta pagar</dt><dd>{money(b.toPay)}</dd></div><div><dt>Límite</dt><dd>{money(b.limit)}</dd></div></dl>
        {placesOf(s).length > 1 && <small>Suma todas tus propiedades.</small>}</>}
      <button type="button" className="budget-e" onClick={() => setEdit(true)}>{b.limit == null ? 'Poner límite' : 'Cambiar límite'}</button>
    </section>
    {edit && <BudgetSheet onClose={() => setEdit(false)} />}
  </>
}
function BudgetSheet({ onClose }) {
  const { s, set, say, today } = useLumo()
  const b = budgetOf(s, today)
  const [v, setV] = useState(String((b.limit ?? b.suggested) / 100)), [err, setErr] = useState('')
  const n = Math.round(Number(v) * 100), step = (k) => { setErr(''); setV(String(Math.max(100, (Math.round(Number(v) || 0) + k)))) }
  const save = (e) => {
    e.preventDefault()
    if (!(n >= 10000 && n <= 1e8)) return setErr('Escribe un límite entre $100 y $1,000,000.')
    set({ budget: n }); say('Guardamos tu presupuesto.'); onClose()
  }
  return (
    <Sheet title="Presupuesto del mes" onClose={onClose}>
      <form className="stack" onSubmit={save} noValidate>
        <p className="muted">Este mes llevas {money(b.spent)} y te falta pagar {money(b.toPay)}. Por lo que sueles pagar, te sugerimos {money(b.suggested)}.</p>
        <div className="jar-big"><Jar level={n > 0 ? Math.max(0, (n - b.spent - b.toPay) / n) : 0} over={n < b.spent + b.toPay} /><p aria-live="polite">{n >= b.spent + b.toPay ? <>Te quedarían <b>{money(n - b.spent - b.toPay)}</b> libres</> : <>Te faltarían <b>{money(b.spent + b.toPay - (n || 0))}</b></>}</p></div>
        <div className="money-step"><button type="button" aria-label="Quitar 100 pesos" onClick={() => step(-100)}><Minus size={22} aria-hidden /></button><label><span className="sr">Límite en pesos</span>$<input inputMode="decimal" value={v} aria-invalid={!!err} style={{ width: `${Math.max(3, v.length) + 0.4}ch` }} onChange={(e) => { setErr(''); setV(e.target.value.replace(/[^\d.]/g, '').slice(0, 10)) }} /></label><button type="button" aria-label="Sumar 100 pesos" onClick={() => step(100)}><Plus size={22} aria-hidden /></button></div>
        {err && <p className="err" role="alert">{err}</p>}
        <Button type="submit">Guardar límite</Button>
        {b.limit != null && <button type="button" className="link center" onClick={() => { set({ budget: null }); say('Quitaste el límite.'); onClose() }}>Quitar el límite</button>}
      </form>
    </Sheet>
  )
}

// ---- avisos ----
export function Notices() {
  const { s, set, say, today, preview } = useLumo()
  const nav = useNavigate()
  const list = useMemo(() => inbox(s, today), [s, today]), fresh = useRef(list.filter((n) => !s.seen.includes(n.id)).map((n) => n.id)).current
  useEffect(() => { if (fresh.length) set((x) => ({ ...x, seen: [...new Set([...x.seen, ...fresh])].slice(-200) })) }, [fresh, set])
  const cfg = s.notify, put = (x) => set((y) => ({ ...y, notify: { ...y.notify, ...x } }))
  const turn = async (on) => {
    if (on && !(await askNotify())) return say('Tu teléfono no dio permiso. Actívalo en Ajustes, Aplicaciones, Lumo, Notificaciones.', 6000)
    put({ on }); say(on ? 'Activaste los avisos.' : 'Apagaste los avisos.')
  }
  const test = async () => {
    const all = { ...s, notify: { ...cfg, on: true, bills: true, usage: true } }
    const n = [...Array(46)].reduce((a, _, i) => a ?? noticesOn(all, addDays(today, i)).find((x) => x.kind === 'vence'), null) ?? { title: 'Estás al corriente', body: 'No tienes recibos por vencer.', path: '/' }
    if (!isNative) return preview(n)
    if (!(await askNotify())) return say('Tu teléfono no dio permiso para mostrar avisos.')
    await notifyNow(n); say('Llegará en unos 5 segundos. Puedes salir de la app para verlo.')
  }
  return (
    <main className="screen pad">
      <Header title="Avisos" />
      <section className={'notify-h' + (cfg.on ? ' on' : '')}><BellScene on={cfg.on} />
        <h2>{cfg.on ? 'Nosotros nos acordamos' : 'Que no se te pase ninguno'}</h2><p>{cfg.on ? `Te avisamos a las ${hourText(cfg.hour)}, un día antes de vencer y el mismo día.` : 'Te avisamos un día antes de vencer y el mismo día.'}</p>
        <span className="notify-s"><Switch on={cfg.on} label="Avisarme en el teléfono" onChange={turn} /><b>{cfg.on ? 'Activados' : 'Apagados'}</b></span></section>
      <section className="notify-c">
        {cfg.on && <>
          <div className="between"><span className="row-t"><b>Vencimientos</b><small>Con el monto y un toque para pagar</small></span><Switch on={cfg.bills} label="Avisos de vencimiento" onChange={(bills) => put({ bills })} /></div>
          <div className="between"><span className="row-t"><b>Consumo raro</b><small>A las 8 de la noche, si pasas tu promedio</small></span><Switch on={cfg.usage} label="Avisos de consumo raro" onChange={(usage) => put({ usage })} /></div>
          <div className="choice"><small id="hora">Hora de los vencimientos</small><Seg label="Hora de los vencimientos" value={cfg.hour} onChange={(hour) => put({ hour })} options={[[8, '8 am'], [9, '9 am'], [14, '2 pm'], [19, '7 pm']]} /></div></>}
        <div className="choice"><small>Consumo raro es usar de más</small><Seg label="Cuánto más es consumo raro" value={cfg.pct} onChange={(pct) => put({ pct })} options={[[15, '15%'], [25, '25%'], [40, '40%']]} /></div>
        <button type="button" className="try" onClick={test}><BellRing size={18} aria-hidden />Probar un aviso</button>
        {!isNative && <small className="muted">En el navegador solo ves la muestra. Los avisos con la app cerrada llegan en Android.</small>}
      </section>
      <h2 className="title">Para hoy</h2>
      <ul className="notices">{list.map((n) => { const Icon = n.type ? ICONS[n.type] : NOTICE_ICON[n.kind]; return <li key={n.id}><button type="button" className="row" onClick={() => nav(n.path)}><i className={`dot ${n.type ? `t-${n.type}` : 'warn'}`}><Icon size={20} aria-hidden /></i><span className="row-t"><b>{n.title}</b><small>{n.body}</small></span>{fresh.includes(n.id) && <em>Nuevo</em>}<ChevronRight size={18} aria-hidden /></button></li> })}</ul>
      {!list.length && <p className="empty">Todo en orden. No hay nada que avisarte hoy.</p>}
    </main>
  )
}
const hourText = (h) => (h === 8 ? '8 am' : h === 9 ? '9 am' : h === 14 ? '2 pm' : '7 pm')

// Muestra de una notificación, para probarla en el navegador.
export function Banner({ notice, onClose }) {
  const nav = useNavigate()
  useEffect(() => { const t = setTimeout(onClose, 9000); return () => clearTimeout(t) }, [notice, onClose])
  return <div className="banner"><button type="button" onClick={() => { onClose(); nav(notice.path) }}><i><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" /></svg></i><span><small>Lumo, ahora</small><b>{notice.title}</b><span>{notice.body}</span></span></button><button type="button" className="x" aria-label="Cerrar el aviso" onClick={onClose}><X size={18} aria-hidden /></button></div>
}

// ---- dividir gastos ----
const HUES = ['#ffc14d', '#7fe3ea', '#b9a2ff', '#b6e38d', '#ffb37a', '#ffb3c2', '#7fe0c3', '#7ccbff', '#e3d27a']
const Face = ({ name, i }) => <i className="face" style={{ background: i < 0 ? '#fff' : HUES[i % HUES.length] }} aria-hidden>{name.slice(0, 1).toUpperCase()}</i>
export function SplitLink({ bill }) {
  const { s } = useLumo()
  const nav = useNavigate(), d = splitOf(s, bill.id)
  return (
    <button type="button" className="split-l" onClick={() => nav(`/dividir/${bill.id}`)}>
      {d ? <span className="faces">{d.people.slice(0, 3).map((p, i) => <Face key={p.name} name={p.name} i={i} />)}</span> : <i className="dot"><HandCoins size={20} aria-hidden /></i>}
      <span className="row-t"><b>{d ? `Dividido entre ${d.people.length + 1}` : 'Dividir este recibo'}</b><small>{d ? (d.owed ? `Faltan ${money(d.owed)}` : 'Todos pusieron su parte') : 'Con roomies o familia'}</small></span><ChevronRight size={18} aria-hidden />
    </button>
  )
}
export function Split() {
  const { id } = useParams()
  const { s, set, say } = useLumo()
  const [name, setName] = useState(''), [err, setErr] = useState(''), [edit, setEdit] = useState(null)
  const bill = s.bills.find((b) => b.id === id)
  if (!bill) return <Navigate to="/" replace />
  const v = serviceOf(s, bill), d = splitOf(s, id), people = d?.people ?? [], mine = d?.mine ?? bill.amount
  const add = (n) => { const r = addPerson(s, id, n); if (r.error) return setErr(r.error); set(r.state); setName(''); setErr('') }
  const recent = s.people.filter((n) => !people.some((p) => p.name === n)).slice(-6)
  const remind = async () => {
    const text = `${v.name}, recibo de ${plain(v.type)} por ${money(bill.amount)}. Falta: ${d.waiting.map((p) => `${p.name} ${money(p.amount)}`).join(', ')}.`
    try { if (await shareText(text) === 'copiado') say('Copiamos el recordatorio para que lo pegues donde quieras.') } catch (e) { if (e.name !== 'AbortError' && !/cancel/i.test(e.message)) say('No se pudo compartir en este dispositivo.') }
  }
  return (
    <main className="screen pad split-p">
      <Header title="Dividir recibo" />
      <section className={`split-h t-${v.type}`}><p>Recibo de {plain(v.type)}, {v.name}</p><Amount cents={bill.amount} />
        <div className="split-pie" role="img" aria-label={`Tu parte ${money(mine)}${people.map((p) => `, ${p.name} ${money(p.amount)}`).join('')}`}><Pie parts={[{ name: s.user.name, amount: mine, color: '#ffffff', done: true }, ...people.map((p, i) => ({ name: p.name, amount: p.amount, color: HUES[i % HUES.length], done: p.paid }))]} /></div>
        <p>{!d ? 'Agrega a alguien y lo repartimos en partes iguales.' : d.owed ? `Ya juntaste ${money(d.got)}. Faltan ${money(d.owed)}.` : 'Listo, todos pusieron su parte.'}</p></section>
      <ul className="stack parts">
        <li className="row"><Face name={s.user.name} i={-1} /><span className="row-t"><b>Tú</b><small>Pagas el recibo completo</small></span><b className="part-n">{money(mine)}</b></li>
        {people.map((p, i) => <li className="row" key={p.name}><Face name={p.name} i={i} />
          <button type="button" className="row-t" aria-label={`Editar la parte de ${p.name}, ${money(p.amount)}`} onClick={() => setEdit(p)}><b>{p.name}</b><small className="under">{money(p.amount)}</small></button>
          <button type="button" className="got" aria-pressed={p.paid} aria-label={`${p.name} ya puso su parte`} onClick={() => set((x) => togglePaid(x, id, p.name))}>{p.paid && <Check size={16} strokeWidth={3} aria-hidden />}{p.paid ? 'Ya puso' : 'Falta'}</button></li>)}
      </ul>
      <form className="add-p" onSubmit={(e) => { e.preventDefault(); add(name) }} noValidate>
        <Field icon={UserPlus} label="Agregar a alguien" placeholder="Nombre" maxLength={20} autoComplete="off" value={name} error={err} onChange={(e) => { setName(e.target.value); setErr('') }} right={<button type="submit" className="round accent" aria-label="Agregar persona"><Plus size={20} aria-hidden /></button>} />
      </form>
      {recent.length > 0 && <div className="chips" role="group" aria-label="Personas recientes">{recent.map((n) => <button type="button" key={n} onClick={() => add(n)}><Plus size={14} aria-hidden />{n}</button>)}</div>}
      <p className="muted hint">Es una lista para llevar la cuenta. Lumo no cobra ni avisa a estas personas.</p>
      {d?.owed > 0 && <div className="end"><Button icon={Share} arrow={false} onClick={remind}>Compartir recordatorio</Button></div>}
      {edit && <PartSheet p={edit} billId={id} onClose={() => setEdit(null)} />}
    </main>
  )
}
function PartSheet({ p, billId, onClose }) {
  const { s, set } = useLumo()
  const [v, setV] = useState((p.amount / 100).toFixed(2)), [err, setErr] = useState('')
  const save = (e) => {
    e.preventDefault()
    const r = v === '' ? { error: 'Escribe cuánto le toca.' } : setPart(s, billId, p.name, Math.round(Number(v) * 100))
    if (r.error) return setErr(r.error)
    set(r.state); onClose()
  }
  return <Sheet title={`Parte de ${p.name}`} onClose={onClose}><form className="stack" onSubmit={save} noValidate><Field icon={Wallet} label="Le toca (MXN)" inputMode="decimal" value={v} error={err} onChange={(e) => { setV(e.target.value.replace(/[^\d.]/g, '')); setErr('') }} /><p className="muted">Lo que falte para completar el recibo se suma a tu parte.</p><Button type="submit">Guardar</Button><button type="button" className="link center" onClick={() => { set((x) => removePerson(x, billId, p.name)); onClose() }}>Quitar a {p.name}</button></form></Sheet>
}

// ---- celular ----
const gb = (x) => x.toFixed(x < 10 ? 1 : 0)
export function DataPlan({ sid }) {
  const { s, today } = useLumo()
  const d = useMemo(() => dataUsage(s, sid, today), [s, sid, today])
  const last = [...d.days].slice(-7), [pick, setPick] = useState(today), max = Math.max(...last.map(([, x]) => x.value))
  const r = Math.min(1, d.used / d.plan), tight = d.projected > d.plan, cur = d.days.get(pick) ? pick : today
  return <>
    <section className="box-t data-c"><h2>Tus gigas</h2>
      <div className="data-r"><div role="img" aria-label={`Te quedan ${gb(d.left)} de ${d.plan} GB`}><DataPhone ratio={1 - r}><text x="60" y="104">{gb(d.left)}</text><text x="60" y="124" className="t2">GB libres</text></DataPhone></div>
        <dl><div><dt>Usaste</dt><dd>{gb(d.used)} GB</dd></div><div><dt>Tu plan</dt><dd>{d.plan} GB</dd></div><div><dt>Se renuevan</dt><dd>{d.daysLeft === 1 ? 'Mañana' : `En ${d.daysLeft} días`}</dd></div></dl></div>
      <p className={'tip' + (tight ? ' bad' : '')}>{tight ? <TriangleAlert size={18} aria-hidden /> : <Check size={18} aria-hidden />}{tight ? `A este ritmo usarías ${gb(d.projected)} GB. Conecta el wifi cuando puedas.` : `A este ritmo te alcanza hasta el ${day(d.renews)}.`}</p></section>
    <section className="box-t"><div className="between"><h2>Gigas por día</h2><b aria-live="polite">{d.days.get(cur).value.toFixed(2)} GB</b></div>
      <div className="week-bars">{last.map(([k, x]) => <button type="button" key={k} aria-pressed={cur === k} aria-label={`${day(k)}, ${x.value.toFixed(2)} GB`} onClick={() => setPick(k)}><i style={{ height: 14 + (x.value / max) * 80 }} /><span>{k === today ? 'Hoy' : weekday(k)}</span></button>)}</div><small className="note">Datos de ejemplo.</small></section>
  </>
}

// ---- TV ----
const APPS = [['Netflix', 'N', '#b81d24', 21900], ['Disney+', 'D', '#123a8c', 24900], ['Max', 'M', '#3b1fb0', 17900], ['Prime Video', 'P', '#0b5f86', 9900], ['ViX', 'V', '#c2410c', 11900], ['YouTube', 'Y', '#a11212', 15900]]
const CHANNELS = [['Noticias', 101, Newspaper, '#ff8f7a'], ['Deportes', 201, Trophy, '#ffc14d'], ['Cine', 301, Clapperboard, '#b9a2ff'], ['Series', 341, Drama, '#ffb3c2'], ['Infantil', 401, Baby, '#7fe3ea'], ['Cultura', 501, Landmark, '#b6e38d'], ['Música', 601, Music, '#7ccbff'], ['Cocina', 641, ChefHat, '#ffb37a']]
export function TvTools({ sid, plan }) {
  const { s, set } = useLumo()
  const mine = s.apps[sid] ?? [], extra = APPS.filter(([n]) => mine.includes(n)).reduce((a, x) => a + x[3], 0)
  const flip = (n) => set((x) => { const now = x.apps[sid] ?? []; return { ...x, apps: { ...x.apps, [sid]: now.includes(n) ? now.filter((y) => y !== n) : [...now, n] } } })
  const fav = (c) => set((x) => ({ ...x, favs: x.favs.includes(c) ? x.favs.filter((y) => y !== c) : [...x.favs, c] }))
  const sorted = [...CHANNELS].sort((a, b) => s.favs.includes(b[1]) - s.favs.includes(a[1]) || a[1] - b[1])
  return <>
    <section className="box-t"><h2>Tus plataformas</h2><p>Marca las que pagas para ver cuánto gastas en total.</p>
      <div className="apps">{APPS.map(([n, l, c, p]) => { const on = mine.includes(n); return <button type="button" role="checkbox" aria-checked={on} key={n} onClick={() => flip(n)}><i style={{ background: c }} aria-hidden>{l}{on && <u><Check size={12} strokeWidth={4} /></u>}</i><b>{n}</b><small>{money(p)}</small></button> })}</div>
      <div className="between apps-t"><span><b>Al mes en total</b><small>TV {money(plan)}{extra > 0 && ` más plataformas ${money(extra)}`}</small></span><b className="sum" aria-live="polite">{money(plan + extra)}</b></div>
      <small className="note">Precios de ejemplo. Lumo no paga ni cancela estas plataformas.</small></section>
    <section className="box-t"><h2>Tus canales</h2><p>Toca un canal para ponerlo entre tus favoritos.</p><ul className="chan">{sorted.map(([n, c, Icon, color]) => { const on = s.favs.includes(c); return <li key={c}><button type="button" aria-pressed={on} aria-label={`${n}, canal ${c}, favorito`} style={{ '--h': color }} onClick={() => fav(c)}><Icon className="chan-i" size={54} strokeWidth={1.4} aria-hidden /><span>{n}</span><small>{c}</small><Star className="chan-s" size={20} fill={on ? 'currentColor' : 'none'} aria-hidden /></button></li> })}</ul><small className="note">Lista de ejemplo.</small></section>
  </>
}

// ---- escáner ----
const CAM_ERR = { NotAllowedError: 'No tenemos permiso para usar la cámara. Puedes darlo en los ajustes o elegir una foto.', NotFoundError: 'Este dispositivo no tiene cámara. Elige una foto del recibo.', NotReadableError: 'Otra app está usando la cámara. Ciérrala o elige una foto.' }
// Los códigos de barras solo se leen casi derechos: cada intento gira la imagen un poco distinto.
const TILTS = [0, 30, -30, 90, 60, -60]
function readTilted(reader, canvas, src, w, h, deg) {
  const k = Math.min(1, 1600 / Math.max(w, h)), r = (deg * Math.PI) / 180, c = Math.abs(Math.cos(r)), n = Math.abs(Math.sin(r))
  canvas.width = Math.round((w * c + h * n) * k); canvas.height = Math.round((w * n + h * c) * k)
  const x = canvas.getContext('2d', { willReadFrequently: true })
  x.fillStyle = '#fff'; x.fillRect(0, 0, canvas.width, canvas.height)
  x.translate(canvas.width / 2, canvas.height / 2); x.rotate(r); x.scale(k, k); x.drawImage(src, -w / 2, -h / 2)
  try { return readCode(reader.decodeFromCanvas(canvas).getText()) } catch { return null }
}
const OTHER = 'Ese código no trae tu número de cuenta. Busca el código de barras del recibo.'
export function Scanner({ onClose, onRead, onExample }) {
  const video = useRef(null), read = useRef(onRead); read.current = onRead
  const [err, setErr] = useState(''), [live, setLive] = useState(false), [busy, setBusy] = useState(false)
  useEffect(() => {
    let stream, timer, gone = false
    ;(async () => {
      if (!navigator.mediaDevices?.getUserMedia) return setErr('La cámara no está disponible aquí. Elige una foto del recibo.')
      try {
        const { BrowserMultiFormatReader } = await import('@zxing/browser')
        if (gone) return
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } })
        if (gone) return stream.getTracks().forEach((t) => t.stop())
        const v = video.current, reader = new BrowserMultiFormatReader(), canvas = document.createElement('canvas')
        v.srcObject = stream; await v.play()
        if (gone) return
        setLive(true)
        let i = 0
        const look = () => {
          if (gone) return
          const c = v.videoWidth ? readTilted(reader, canvas, v, v.videoWidth, v.videoHeight, TILTS[i++ % TILTS.length]) : null
          if (c?.code.length >= 8) { gone = true; navigator.vibrate?.(60); return read.current(c) }
          if (c && !c.code) setErr(OTHER)
          timer = setTimeout(look, 60)
        }
        look()
      } catch (e) { if (!gone) setErr(CAM_ERR[e.name] ?? 'No se pudo abrir la cámara. Elige una foto del recibo.') }
    })()
    return () => { gone = true; clearTimeout(timer); stream?.getTracks().forEach((t) => t.stop()) }
  }, [])
  const photo = async (e) => {
    const file = e.target.files[0]; e.target.value = ''
    if (!file) return
    setBusy(true); setErr('')
    let other = false
    try {
      const { BrowserMultiFormatReader } = await import('@zxing/browser')
      const img = await createImageBitmap(file), reader = new BrowserMultiFormatReader(), canvas = document.createElement('canvas')
      for (const deg of TILTS) {
        const c = readTilted(reader, canvas, img, img.width, img.height, deg)
        if (c?.code.length >= 8) return read.current(c)
        if (c && !c.code) other = true
        await new Promise((r) => setTimeout(r)) // deja respirar a la pantalla
      }
    } catch { /* la foto no se pudo abrir */ }
    setErr(other ? OTHER : 'No encontramos un código en esa foto. Prueba con otra más cercana y con buena luz.'); setBusy(false)
  }
  return (
    <Sheet title="Escanear recibo" onClose={onClose}>
      <div className={'scanner cam' + (live ? ' live' : '')}><video ref={video} muted playsInline aria-label="Vista de la cámara" />{live && <><i /><b className="corners" aria-hidden /></>}{!live && !err && <p role="status">Abriendo la cámara</p>}</div>
      <p className={err ? 'err' : 'center muted'} role={err ? 'alert' : undefined}>{err || 'Pon el código de barras dentro del marco.'}</p>
      <label className="btn btn-ink btn-center file"><ImageUp size={20} aria-hidden /><span>{busy ? 'Leyendo la foto' : 'Elegir una foto'}</span><input type="file" accept="image/*" disabled={busy} onChange={photo} /></label>
      <button type="button" className="link center" onClick={onExample}>Usar un recibo de ejemplo</button>
      <p className="hint">La imagen se lee en tu teléfono y no se guarda.</p>
    </Sheet>
  )
}

// ---- apariencia ----
export function LookBox() {
  const { s, set } = useLumo()
  const put = (x) => set((y) => ({ ...y, look: { ...y.look, ...x } }))
  return <section className="look"><h2>Apariencia</h2>
    <div className="looks" role="group" aria-label="Tema">{[['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Oscuro']].map(([k, l]) => <button type="button" key={k} aria-pressed={s.look.theme === k} onClick={() => put({ theme: k })}><MiniApp kind={k} />{l}</button>)}</div>
    <div className="looks sizes" role="group" aria-label="Tamaño de letra">{[[1, 'Normal'], [1.12, 'Grande'], [1.25, 'Muy grande']].map(([k, l], i) => <button type="button" key={k} aria-pressed={s.look.size === k} onClick={() => put({ size: k })}><i style={{ fontSize: 22 + i * 9 }} aria-hidden>Aa</i>{l}</button>)}</div></section>
}
