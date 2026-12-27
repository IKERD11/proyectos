import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Bell, CalendarDays, Check, ChevronLeft, ChevronRight, CreditCard, Download, Hash, Landmark, LoaderCircle, LogOut, Plus, Repeat, ScanLine, Share, ShieldCheck, TrendingDown, TrendingUp, TriangleAlert, Ban, WifiOff, ReceiptText } from 'lucide-react'
import { ERRORS, TYPES, addDays, addMonths, addService, advanceDay, dailyUsage, diffDays, groupOf, historyOf, inPlace, newBills, pay, paymentsIn, pending, seed, serviceOf, summary } from './store.js'
import { useLumo } from './ctx.jsx'
import { askNotify, isNative, saveImage, shareText } from './native.js'
import { ScanArt } from './arte.jsx'
import { inbox, reminds } from './avisos.js'
import { BudgetCard, LookBox, PlaceBar, Scanner, SplitLink, UsageAlert } from './extras.jsx'
import { DARK, Scene, ServiceStrip } from './services.jsx'
import { Amount, BillRow, Building, Button, Curves, Field, Header, ICONS, Nav, PickBill, Round, Seg, Sheet, Switch, day, dueText, fullDay, money, monthShort, monthYear, weekday } from './ui.jsx'

const title = (bill, s) => { const v = serviceOf(s, bill); return `${TYPES[v.type].label}, ${v.name}` }
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`

export function Home() {
  const { s: all, today } = useLumo()
  const s = inPlace(all)
  const nav = useNavigate()
  const [pick, setPick] = useState(null)
  const [sheet, setSheet] = useState(null)
  const sum = summary(s, today), open = pending(s)
  const days = [...Array(7)].map((_, i) => addDays(today, i))
  const paid = s.bills.filter((b) => b.status === 'pagado').sort((a, b) => b.due.localeCompare(a.due)).slice(0, 1)
  const list = pick ? open.filter((b) => b.due === pick) : [...open, ...paid]
  const hour = new Date().getHours()
  const fresh = useMemo(() => inbox(all, today).filter((n) => !all.seen.includes(n.id)).length, [all, today])
  const NextIcon = sum.next && ICONS[serviceOf(s, sum.next).type]
  const auto = s.services.filter((x) => x.autopay).length
  return (
    <>
      <main className="screen pad has-nav">
        <header className="hello">
          <button type="button" className="avatar" aria-label="Tu perfil" onClick={() => nav('/perfil')}>{s.user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}</button>
          <div className="grow"><small>{hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches'},</small><h1>{s.user.name}</h1></div>
          <Round icon={ScanLine} label="Escanear recibo" tone="accent" onClick={() => nav('/agregar?escanear=1')} />
          <span className="badge-w"><Round icon={Bell} label={fresh ? `Avisos, ${plural(fresh, 'nuevo', 'nuevos')}` : 'Avisos'} onClick={() => nav('/avisos')} />{fresh > 0 && <i className="badge" aria-hidden>{fresh}</i>}</span>
        </header>
        <PlaceBar />
        <UsageAlert />
        <div className="week">{days.map((d) => {
          const has = open.some((b) => b.due === d)
          return <button type="button" key={d} aria-pressed={pick ? pick === d : d === today} aria-label={`${day(d)}${has ? ', vence un recibo' : ''}`} className={(pick ?? today) === d ? 'on' : ''} onClick={() => setPick(pick === d || d === today ? null : d)}><small>{weekday(d)}</small><b>{Number(d.slice(8))}</b><i className={has ? 'due' : ''} /></button>
        })}</div>
        <section className="card-accent">
          <Curves />
          <div className="between"><b>Total por pagar</b>{sum.next && <span className="chip ink"><NextIcon size={14} aria-hidden />{dueText(sum.next.due, today)}</span>}</div>
          <Amount cents={sum.due} />
          <div className="bar" role="img" aria-label={`${Math.round(sum.progress * 100)}% pagado`}><i style={{ width: `${sum.progress * 100}%` }} /></div>
          <dl><div><dt>Pagado en {monthShort(today)}</dt><dd>{money(sum.paid)}</dd></div><div><dt>Pendientes</dt><dd>{plural(sum.count, 'recibo', 'recibos')}</dd></div></dl>
          {sum.count > 0 && <Button onClick={() => nav(`/pagar/${open.map((b) => b.id).join(',')}`)}>{sum.count === 1 ? 'Pagar el recibo' : `Pagar los ${sum.count} recibos`}</Button>}
        </section>
        <BudgetCard />
        <h2 className="title">Tus servicios</h2>
        <ServiceStrip />
        <section className="card-ink auto">
          <div className="grow"><span className="chip accent"><Repeat size={13} aria-hidden />Pago automático</span><p>{auto ? `Activo en ${plural(auto, 'servicio', 'servicios')}. Pagamos un día antes de que venzan.` : 'Olvídate de las fechas. Pagamos tus recibos un día antes de que venzan.'}</p></div>
          <Round icon={Repeat} label="Configurar pago automático" tone="accent" onClick={() => setSheet('auto')} />
        </section>
        <div className="between title"><h2>{pick ? `Vencen el ${day(pick)}` : 'Tus recibos'}</h2><button type="button" className="link soft" onClick={() => (pick ? setPick(null) : nav('/recibos'))}>{pick ? 'Quitar filtro' : 'Ver todos'}</button></div>
        <div className="stack">{list.map((b) => <BillRow key={b.id} bill={b} />)}{!list.length && <p className="empty">Ningún recibo vence este día.</p>}</div>
      </main>
      <Nav />
      {sheet === 'auto' && <AutoSheet onClose={() => setSheet(null)} />}
    </>
  )
}
export function AutoSheet({ onClose }) {
  const { s, set } = useLumo()
  const m = s.methods.find((x) => x.id === s.defaultMethod)
  return (
    <Sheet title="Pago automático" onClose={onClose}>
      <p className="muted">Pagamos un día antes del vencimiento con {m.label} {m.last4}, tu método principal.</p>
      <div className="stack">{s.services.map((v) => { const Icon = ICONS[v.type]; return (
        <div className="row soft" key={v.id}><i className="dot"><Icon size={20} aria-hidden /></i><span className="row-t"><b>{TYPES[v.type].label}</b><small>{v.name}</small></span><Switch on={v.autopay} label={`Pago automático de ${TYPES[v.type].label}, ${v.name}`} onChange={(on) => set((x) => ({ ...x, services: x.services.map((y) => (y.id === v.id ? { ...y, autopay: on } : y)) }))} /></div>) })}</div>
    </Sheet>
  )
}

function Ticket({ bill, on, onToggle, hero }) {
  const { s, today } = useLumo()
  const nav = useNavigate()
  const v = serviceOf(s, bill), pick = !!onToggle, late = diffDays(bill.due, today) < 0
  return (
    <div className={`tk t-${v.type}${hero ? ' hero' : ''}${on ? ' on' : ''}`}>
      <Scene type={v.type} />
      <button type="button" className="tk-b" {...(pick ? { role: 'checkbox', 'aria-checked': on } : {})} onClick={pick ? onToggle : () => nav(`/recibo/${bill.id}`)}>
        <span className="tk-t"><b>{TYPES[v.type].label}</b><small>{v.name}{v.autopay && ', pago automático'}</small></span>
        <span className="tk-m"><strong>{money(bill.amount)}</strong><em className={late ? 'late' : ''}>{dueText(bill.due, today)}</em></span>
        {pick && <i className="tick">{on && <Check size={18} strokeWidth={3} aria-hidden />}</i>}
      </button>
      {hero && <Button kind="tick" onClick={() => nav(`/pagar/${bill.id}`)}>Pagar ahora</Button>}
    </div>
  )
}
export function Bills() {
  const { s: all } = useLumo()
  const s = inPlace(all), many = new Set(all.services.map((v) => v.name)).size > 1
  const nav = useNavigate()
  const [tab, setTab] = useState('pendiente')
  const [picked, setPicked] = useState(null) // null: sin seleccionar varios
  const open = pending(s)
  const list = tab === 'pendiente' ? open : s.bills.filter((b) => b.status === 'pagado').sort((a, b) => b.due.localeCompare(a.due))
  const groups = [...new Set(list.map((b) => monthYear(b.due)))].map((m) => [m, list.filter((b) => monthYear(b.due) === m)])
  const sel = picked ? open.filter((b) => picked.includes(b.id)) : []
  const total = sel.reduce((a, b) => a + b.amount, 0)
  const toggle = (id) => setPicked((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]))
  return (
    <>
      <main className="screen pad has-nav">
        <div className="between top-row"><h1 className="h1">{picked ? 'Elige recibos' : 'Recibos'}</h1>
          {tab === 'pendiente' && open.length > 1 && <button type="button" className="link" onClick={() => setPicked(picked ? null : open.map((b) => b.id))}>{picked ? 'Cancelar' : 'Pagar varios'}</button>}</div>
        {many && !picked && <PlaceBar />}
        {tab === 'pendiente' && open.length > 0 && <section className="owe"><p><b>{money(picked ? total : open.reduce((a, b) => a + b.amount, 0))}</b><span>{picked ? `en ${plural(sel.length, 'recibo elegido', 'recibos elegidos')}` : `por pagar en ${plural(open.length, 'recibo', 'recibos')}`}</span></p>
          <div className="owe-bar" aria-hidden>{open.map((b) => <i key={b.id} className={`t-${serviceOf(s, b).type}${picked && !picked.includes(b.id) ? ' off' : ''}`} style={{ flexGrow: b.amount }} />)}</div></section>}
        {!picked && <Seg value={tab} onChange={setTab} options={[['pendiente', 'Pendientes'], ['pagado', 'Pagados']]} />}
        {tab === 'pendiente'
          ? groups.map(([m, bs]) => <section className="stack" key={m}><h2 className="cap">{m}</h2>{bs.map((b) => picked ? <Ticket key={b.id} bill={b} on={picked.includes(b.id)} onToggle={() => toggle(b.id)} /> : <Ticket key={b.id} bill={b} hero={b === open[0]} />)}</section>)
          : groups.map(([m, bs]) => <section className="paid-m" key={m}><div className="between"><h2>{m}</h2><b>{money(bs.reduce((x, b) => x + b.amount, 0))}</b></div>{bs.map((b) => <BillRow key={b.id} bill={b} />)}</section>)}
        {!list.length && <p className="empty">Estás al corriente. No tienes recibos por pagar.</p>}
      </main>
      {picked ? <div className="float"><Button disabled={!sel.length} onClick={() => nav(`/pagar/${sel.map((b) => b.id).join(',')}`)}>{sel.length ? `Pagar ${plural(sel.length, 'recibo', 'recibos')}, ${money(total)}` : 'Elige al menos un recibo'}</Button></div> : <Nav />}
    </>
  )
}

export function Detail() {
  const { id } = useParams()
  const { s, set, say, today } = useLumo()
  const nav = useNavigate()
  const [tab, setTab] = useState('d')
  const bill = s.bills.find((b) => b.id === id)
  if (!bill) return <Navigate to="/" replace />
  const v = serviceOf(s, bill), t = TYPES[v.type], paid = bill.status === 'pagado'
  const payment = paid && s.payments.find((p) => p.id === bill.paymentId)
  const stats = bill.usage != null
    ? [[`${bill.usage} ${t.unit}`, 'Consumo'], [`${bill.days} días`, 'Periodo'], [money(Math.round(bill.amount / bill.usage)), `Costo por ${t.unit}`]]
    : [[bill.annual ? '12 meses' : `${bill.days} días`, 'Periodo'], v.type === 'predio' ? [bill.annual ? 'Anual' : 'Bimestral', 'Pago'] : ['Tarifa fija', 'Plan'], [day(bill.due), 'Vencimiento']]
  const on = reminds(s, bill.id)
  const text = `${t.label}, ${v.name}: ${money(bill.amount)}. ${paid ? `Pagado el ${fullDay(payment.at)}, folio ${payment.id}` : `Vence el ${fullDay(bill.due)}`}.`
  return (
    <main className="screen detail">
      <div className={`detail-hero t-${v.type}${v.type !== 'luz' && DARK.includes(v.type) ? ' dark' : ''}`}>
        {v.type === 'luz' ? <img src="/lampara.webp" alt="" /> : <Scene type={v.type} />}
        <Header right={<Round icon={Share} label="Compartir" onClick={() => share(text, say)} />} />
        <h1>Recibo de {t.label === 'TV' ? 'TV' : t.label.toLowerCase()}</h1>
        <p>{v.name}, {monthYear(bill.due)}</p>
        <Amount cents={bill.amount} />
        <span className={`chip lg ${paid ? 'ink' : 'accent'}`}>{paid ? <Check size={16} aria-hidden /> : <CalendarDays size={16} aria-hidden />}{paid ? `Pagado el ${day(payment.at)}` : dueText(bill.due, today)}</span>
      </div>
      <div className="detail-sheet">
        <dl className="stats">{stats.map(([a, b]) => <div key={b}><dd>{a}</dd><dt>{b}</dt></div>)}</dl>
        <SplitLink bill={bill} />
        <div className="tabs">{[['d', 'Desglose'], ['h', 'Historial'], ['s', 'Datos del servicio']].map(([k, l]) => <button type="button" aria-pressed={tab === k} key={k} onClick={() => setTab(k)}>{l}</button>)}</div>
        {tab === 'd' && <Lines rows={[...bill.lines.map((l) => [l.label, money(l.amount)]), ['Total', money(bill.amount)]]} total />}
        {tab === 'h' && <Lines rows={historyOf(s, v.id).filter((b) => b.id !== bill.id).reverse().slice(0, 6).map((b) => [fullDay(b.due), money(b.amount)])} empty="Este es el primer recibo de este servicio." />}
        {tab === 's' && <button type="button" className="link" onClick={() => nav(`/servicio/${v.id}`)}>Abrir el apartado de {t.label}</button>}
        {tab === 's' && <Lines rows={[[v.type === 'predio' ? 'Clave catastral' : 'Número de cuenta', v.account.replace(/(\d{4})(?=\d)/g, '$1 ')], ['Se paga cada', plural(t.months, 'mes', 'meses')], ['Pago automático', v.autopay ? 'Activado' : 'Desactivado']]} />}
      </div>
      <div className="dock">
        {paid ? <Button onClick={() => nav(`/comprobante/${groupOf(payment)}`)}>Ver comprobante</Button> : <>
          <Round icon={Bell} label={on ? 'Quitar recordatorio' : 'Recordarme'} tone={on ? 'accent big' : 'line big'} aria-pressed={on} onClick={async () => {
            if (!on && !(await askNotify())) return say('Tu teléfono no dio permiso para mostrar avisos.')
            set((x) => ({ ...x, reminders: { ...x.reminders, [bill.id]: !on } }))
            say(on ? 'No te avisaremos de este recibo.' : isNative ? 'Te avisaremos un día antes y el día que vence.' : 'Recordatorio guardado. El aviso llega en la app de Android.')
          }} />
          <Button onClick={() => nav(`/pagar/${bill.id}`)}>Pagar recibo</Button></>}
      </div>
    </main>
  )
}
const Lines = ({ rows, total, empty }) => rows.length ? <dl className="lines">{rows.map(([a, b], i) => <div key={a} className={total && i === rows.length - 1 ? 'total' : ''}><dt>{a}</dt><dd>{b}</dd></div>)}</dl> : <p className="empty">{empty}</p>

export function Pay() {
  const { id } = useParams()
  const { s, set, latest } = useLumo()
  const nav = useNavigate()
  const open = pending(s)
  const [ids, setIds] = useState(() => id.split(',').filter((x) => open.some((b) => b.id === x)))
  const [m, setM] = useState(s.defaultMethod)
  const [step, setStep] = useState(0) // 0 en espera, 1 banco, 2 confirmando
  const [error, setError] = useState(null)
  const [add, setAdd] = useState(false)
  useEffect(() => {
    if (!step) return
    const t = setTimeout(() => {
      if (step === 1) return setStep(2)
      const r = pay(latest(), { billIds: ids, methodId: m })
      if (r.group) nav(`/comprobante/${r.group}`, { replace: true })
      else { setStep(0); setError(r.error) }
      set(r.state)
    }, 1100)
    return () => clearTimeout(t)
  }, [step, ids, m, latest, set, nav])
  if (!open.length && !step) return <Navigate to="/" replace />
  const sel = open.filter((b) => ids.includes(b.id)), total = sel.reduce((a, b) => a + b.amount, 0)
  const only = sel.length === 1 ? serviceOf(s, sel[0]) : null
  const retry = error === 'red' || error === 'rechazo'
  return (
    <main className="screen pad pay">
      <Header title="Confirmar pago" />
      <section className="card-accent"><Curves /><b>Vas a pagar</b><Amount cents={total} /><p>{only ? `Recibo de ${title(sel[0], s)}` : sel.length ? `${sel.length} recibos en un solo cargo` : 'Elige al menos un recibo'}</p></section>
      <h2 className="title">Recibos</h2>
      <div className="stack">{open.map((b) => <PickBill key={b.id} bill={b} on={ids.includes(b.id)} onToggle={() => setIds((x) => (x.includes(b.id) ? x.filter((y) => y !== b.id) : [...x, b.id]))} />)}</div>
      <h2 className="title">Pagar con</h2>
      <div className="stack" role="radiogroup" aria-label="Método de pago">
        {s.methods.map((x) => <Method key={x.id} m={x} on={m === x.id} onClick={() => setM(x.id)} />)}
        <button type="button" className="add-m" onClick={() => setAdd(true)}><Plus size={18} aria-hidden />Agregar otro método</button>
      </div>
      {only && <div className="row"><span className="row-t"><b>Pagar en automático</b><small>Un día antes de cada vencimiento</small></span><Switch on={only.autopay} label="Pagar en automático" onChange={(on) => set((x) => ({ ...x, services: x.services.map((y) => (y.id === only.id ? { ...y, autopay: on } : y)) }))} /></div>}
      <div className="dock pay-dock"><p className="center muted safe"><ShieldCheck size={16} aria-hidden />Pago simulado: no se cobra dinero real.</p><Button disabled={!!step || !sel.length} onClick={() => setStep(1)}>Pagar {money(total)}</Button></div>
      {add && <MethodSheet onClose={() => setAdd(false)} onAdd={setM} />}
      {step > 0 && <Sheet title="Procesando pago" locked><div className="wait"><LoaderCircle className="spin" size={56} strokeWidth={1.5} /><h2 aria-live="polite">{step === 1 ? 'Contactando a tu banco' : 'Confirmando el pago'}</h2><p className="muted">No cierres la app.</p></div></Sheet>}
      {error && <Sheet title={ERRORS[error][0]} onClose={() => setError(null)}><div className="fail"><i><TriangleAlert size={28} aria-hidden /></i><p>{ERRORS[error][1]}</p></div>
        <Button onClick={() => { setError(null); if (retry) setStep(1) }}>{retry ? 'Intentar de nuevo' : 'Revisar el pago'}</Button></Sheet>}
    </main>
  )
}
const Method = ({ m, on, onClick }) => {
  const Icon = m.kind === 'banco' ? Landmark : CreditCard
  return <button type="button" role="radio" aria-checked={on} className={'row method' + (on ? ' on' : '')} onClick={onClick}><i className="dot"><Icon size={20} aria-hidden /></i><span className="row-t"><b>{m.label} {m.last4}</b><small>Saldo de prueba {money(m.balance)}</small></span><i className="radio">{on && <Check size={14} strokeWidth={3} aria-hidden />}</i></button>
}
export function MethodSheet({ onClose, onAdd }) {
  const { set, say } = useLumo()
  const [kind, setKind] = useState('tarjeta'), [label, setLabel] = useState(''), [bal, setBal] = useState('2000'), [err, setErr] = useState({})
  const submit = (e) => {
    e.preventDefault()
    const n = Number(bal), x = {}
    if (label.trim().length < 2) x.label = 'Ponle un nombre para reconocerlo.'
    if (!(n >= 0 && n <= 1e6) || bal === '') x.bal = 'Escribe un saldo entre 0 y 1,000,000.'
    setErr(x)
    if (Object.keys(x).length) return
    const id = `m${Date.now()}`
    set((s) => ({ ...s, methods: [...s.methods, { id, kind, label: label.trim(), last4: String(Math.floor(1000 + Math.random() * 9000)), balance: Math.round(n * 100) }] }))
    onAdd?.(id); say('Agregaste un método de prueba.'); onClose()
  }
  return (
    <Sheet title="Método de prueba" onClose={onClose}>
      <form className="stack" onSubmit={submit} noValidate>
        <p className="muted">No pedimos números de tarjeta. Inventamos los últimos 4 dígitos y tú eliges el saldo.</p>
        <Seg value={kind} onChange={setKind} options={[['tarjeta', 'Tarjeta'], ['banco', 'Cuenta']]} />
        <Field icon={kind === 'banco' ? Landmark : CreditCard} label="Nombre" placeholder="Tarjeta de nómina" maxLength={24} value={label} onChange={(e) => setLabel(e.target.value)} error={err.label} />
        <Field icon={Hash} label="Saldo de prueba (MXN)" type="number" min="0" value={bal} onChange={(e) => setBal(e.target.value)} error={err.bal} />
        <Button type="submit">Agregar método</Button>
      </form>
    </Sheet>
  )
}

async function share(text, say) {
  try { if (await shareText(text) === 'copiado') say('Copiamos los datos para que los pegues donde quieras.') }
  catch (e) { if (e.name !== 'AbortError' && !/cancel/i.test(e.message)) say('No se pudo compartir en este dispositivo.') }
}
async function download(rows, amount, name, say) {
  try {
    await document.fonts.ready
    const box = 80 + rows.length * 84, h = 350 + box + 150
    const c = document.createElement('canvas'); c.width = 900; c.height = h
    const x = c.getContext('2d'), F = (w, n) => (x.font = `${w} ${n}px "Outfit Variable", sans-serif`)
    x.fillStyle = '#a9dcff'; x.fillRect(0, 0, 900, h); x.fillStyle = '#0b1533'; x.textAlign = 'center'
    F(600, 44); x.fillText('Pago realizado', 450, 130); F(300, 130); x.fillText(amount, 450, 280)
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(60, 350, 780, box, 56); x.fill()
    rows.forEach(([a, b], i) => { const y = 442 + i * 84; x.textAlign = 'left'; x.fillStyle = '#56617a'; F(400, 32); x.fillText(a, 110, y); x.textAlign = 'right'; x.fillStyle = '#0b1533'; F(500, 32); x.fillText(b, 790, y) })
    x.textAlign = 'center'; F(500, 28); x.fillText('Lumo. Comprobante simulado, sin validez.', 450, h - 65)
    say(await saveImage(c, `${name}.png`))
  } catch { say('No se pudo guardar el comprobante. Intenta de nuevo.') }
}
export function Receipt() {
  const { id } = useParams()
  const { s, say } = useLumo()
  const nav = useNavigate()
  const ps = paymentsIn(s, id)
  if (!ps.length) return <Navigate to="/" replace />
  const p = ps[0], many = ps.length > 1, sum = ps.reduce((a, x) => a + x.amount, 0)
  const billOf = (x) => s.bills.find((b) => b.id === x.billId)
  const left = pending(s), total = left.reduce((a, b) => a + b.amount, 0)
  const kind = TYPES[serviceOf(s, billOf(p)).type].label
  const rows = [
    ...(many ? ps.map((x) => [title(billOf(x), s), money(x.amount)]) : [['Servicio', title(billOf(p), s)]]),
    ['Fecha', `${fullDay(p.at)}, ${p.at.slice(11)}`], ['Método', p.method], ...(many ? [] : [['Tipo', p.auto ? 'Pago automático' : 'Pago manual']]), ['Folio', id],
  ]
  return (
    <main className="screen receipt">
      <Curves />
      <div className="ok"><Check size={36} aria-hidden /></div>
      <h1>Pago realizado</h1><Amount cents={sum} /><p>{many ? `Pagaste ${ps.length} recibos en un solo cargo.` : `Tu recibo de ${kind === 'TV' ? kind : kind.toLowerCase()} quedó al corriente.`}</p>
      <section className="ticket"><Lines rows={rows} /><div className="two">
        <button type="button" onClick={() => download(rows, money(sum), id, say)}><Download size={18} aria-hidden />Descargar</button>
        <button type="button" onClick={() => share(`Pago de ${ps.map((x) => title(billOf(x), s)).join('; ')} por ${money(sum)}. Folio ${id}. Comprobante simulado.`, say)}><Share size={18} aria-hidden />Compartir</button></div>{!many && <SplitLink bill={billOf(p)} />}</section>
      <div className="end stack"><p className="center"><b>{left.length ? `Te ${left.length === 1 ? 'queda' : 'quedan'} ${plural(left.length, 'recibo', 'recibos')} por ${money(total)}` : 'No tienes más recibos por pagar'}</b></p><Button onClick={() => nav('/', { replace: true })}>Volver al inicio</Button></div>
    </main>
  )
}

export function Usage() {
  const { s: all, today } = useLumo()
  const s = inPlace(all)
  const metered = s.services.filter((v) => TYPES[v.type].unit)
  const [q, setQ] = useSearchParams()
  const sid = (metered.find((x) => x.id === q.get('servicio')) ?? metered[0])?.id
  const [sel, setSel] = useState(null)
  const view = q.get('vista') === 'calendario' ? 'calendario' : 'periodos'
  const go = (servicio, vista) => setQ({ servicio, vista }, { replace: true })
  const v = metered.find((x) => x.id === sid)
  const bars = v ? historyOf(s, v.id).slice(-6) : []
  const i = sel != null && sel < bars.length ? sel : bars.length - 1
  const cur = bars[i], prev = bars[i - 1], t = v && TYPES[v.type]
  const max = Math.max(...bars.map((b) => b.usage)), avg = Math.round(bars.reduce((a, b) => a + b.usage, 0) / bars.length)
  const change = prev ? Math.round((cur.usage / prev.usage - 1) * 100) : null
  const latest = s.services.map((x) => ({ x, b: historyOf(s, x.id).at(-1) })).filter((r) => r.b)
  const spent = latest.reduce((a, r) => a + r.b.amount, 0)
  const ranked = [...latest].sort((a, b) => b.b.amount - a.b.amount)
  const dup = (x) => s.services.filter((y) => y.type === x.type).length > 1
  const per = t?.months === 2 ? 'bimestre' : 'mes'
  if (!v) return <><main className="screen pad has-nav"><Header title="Consumo" /><PlaceBar /><p className="empty">{s.place ? `En ${s.place} no` : 'No'} tienes servicios con medidor. Agrega luz, agua o gas para ver su consumo.</p></main><Nav /></>
  return (
    <>
      <main className={`screen pad has-nav use t-${v.type}`}>
        <Scene key={v.type} type={v.type} ratio={cur.usage / avg / 2} />
        <Header title="Consumo" />
        <div className="picks" role="group" aria-label="Servicio">{metered.map((x) => { const Icon = ICONS[x.type]; return <button type="button" key={x.id} className={`t-${x.type}`} aria-pressed={x.id === sid} onClick={() => { setSel(null); go(x.id, view) }}><i><Icon size={20} aria-hidden /></i><span>{TYPES[x.type].label}{dup(x) && ` ${x.name}`}</span></button> })}</div>
        <section className="use-top"><p>{i === bars.length - 1 ? `Último ${per}` : monthYear(cur.due)}</p>
          <div className="use-n"><b>{cur.usage}</b><span>{t.unit}</span></div>
          {change == null ? <span className="use-chip">Primer periodo</span> : <><span className="use-chip">{change === 0 ? 'Igual' : <>{change < 0 ? <TrendingDown size={16} aria-hidden /> : <TrendingUp size={16} aria-hidden />}{Math.abs(change)}% {change < 0 ? 'menos' : 'más'}</>}</span><small className="use-vs">que el {per} anterior</small></>}</section>
        <Seg dark value={view} onChange={(k) => go(sid, k)} options={[['periodos', 'Resumen'], ['calendario', 'Calendario']]} />
        {view === 'calendario' ? <UsageCalendar key={sid} service={v} /> : <>
        <section className="panel"><div className="between"><h2>Por {per}</h2><small>Promedio {avg} {t.unit}</small></div>
          <div className="bars">{bars.map((b, k) => <button type="button" key={b.id} aria-pressed={k === i} aria-label={`${monthYear(b.due)}: ${b.usage} ${t.unit}`} onClick={() => setSel(k)}><small>{b.usage}</small><i style={{ height: `${(b.usage / max) * 104}px` }} /><span>{monthShort(b.due)}</span></button>)}</div></section>
        <div className="use-facts"><div><small>Te costó</small><b>{money(cur.amount)}</b></div><div><small>Por {t.unit}</small><b>{money(Math.round(cur.amount / cur.usage))}</b></div><div><small>Al día</small><b>{(cur.usage / cur.days).toFixed(1)} {t.unit}</b></div></div>
        <section className="spend"><small>En qué se va tu dinero</small><p><b>{money(spent)}</b> en tus últimos recibos</p>
          <div className="spend-bar" aria-hidden>{ranked.map(({ x, b }) => <i key={x.id} className={`t-${x.type}`} style={{ flexGrow: b.amount }} />)}</div>
          <ul>{ranked.map(({ x, b }) => { const Icon = ICONS[x.type]; return <li key={x.id} className={`t-${x.type}`}><i><Icon size={18} aria-hidden /></i><span>{TYPES[x.type].label}{dup(x) && ` ${x.name}`}</span><small>{Math.round((b.amount / spent) * 100)}%</small><b>{money(b.amount)}</b></li> })}</ul></section></>}
      </main>
      <Nav dark={v.type !== 'agua'} />
    </>
  )
}

const longDay = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })
function UsageCalendar({ service }) {
  const { s, today } = useLumo()
  const nav = useNavigate()
  const [month, setMonth] = useState(`${today.slice(0, 7)}-01`)
  const [pick, setPick] = useState(today)
  const data = useMemo(() => dailyUsage(s, service.id, today), [s, service.id, today])
  const t = TYPES[service.type]
  const n = (x) => x.toFixed(t.unit === 'kWh' ? 1 : 2)
  const inMonth = (d) => d.slice(0, 7) === month.slice(0, 7)
  const len = diffDays(addMonths(month, 1), month)
  const dates = [...Array(len)].map((_, i) => addDays(month, i))
  const lead = (new Date(`${month}T12:00`).getDay() + 6) % 7
  const known = dates.filter((d) => data.has(d)), values = known.map((d) => data.get(d).value)
  const total = values.reduce((a, b) => a + b, 0), max = Math.max(...values), min = Math.min(...values)
  const level = (x) => (max === min ? 2 : Math.min(4, 1 + Math.floor(((x - min) / (max - min)) * 4)))
  const bills = historyOf(s, service.id), dueOn = (d) => bills.find((b) => b.due === d)
  const first = [...data.keys()].reduce((a, b) => (a < b ? a : b), today)
  const lastDue = bills.at(-1)?.due ?? today, end = lastDue > today ? lastDue : today
  const go = (k) => {
    const m = addMonths(month, k)
    setMonth(m)
    setPick(m.slice(0, 7) === today.slice(0, 7) ? today : [...Array(31)].map((_, i) => addDays(m, i)).find((d) => data.has(d) || dueOn(d)) ?? m)
  }
  const info = data.get(pick), due = dueOn(pick)
  return (
    <>
      <section className="panel cal">
        <div className="between"><button type="button" aria-label="Mes anterior" disabled={month.slice(0, 7) <= first.slice(0, 7)} onClick={() => go(-1)}><ChevronLeft size={20} aria-hidden /></button><h2 aria-live="polite">{monthYear(month)}</h2><button type="button" aria-label="Mes siguiente" disabled={month.slice(0, 7) >= end.slice(0, 7)} onClick={() => go(1)}><ChevronRight size={20} aria-hidden /></button></div>
        <div className="cal-grid">
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <small key={i} aria-hidden>{d}</small>)}
          {dates.map((d, i) => {
            const x = data.get(d), b = dueOn(d)
            return <button type="button" key={d} style={i ? undefined : { gridColumnStart: lead + 1 }} disabled={!x && !b} aria-pressed={pick === d} aria-current={d === today ? 'date' : undefined}
              aria-label={`${longDay.format(new Date(`${d}T12:00`))}${x ? `, ${n(x.value)} ${t.unit}` : ''}${b ? ', vence el recibo' : ''}`} className={x ? `l${level(x.value)}` : ''} onClick={() => setPick(d)}><b>{i + 1}</b>{x && <span>{n(x.value)}</span>}{b && <i />}</button>
          })}
        </div>
        <div className="legend"><small>Menos</small><i className="l1" /><i className="l2" /><i className="l3" /><i className="l4" /><small>Más</small><small className="due-key"><i />Vencimiento</small></div>
      </section>
      <section className="panel day" aria-live="polite">
        <small className="cap-first">{longDay.format(new Date(`${pick}T12:00`))}</small>
        {info && <div className="between"><span className="usage sm"><b>{n(info.value)}</b><span>{t.unit}</span></span><span className="right-t"><b>{money(info.cost)}</b><small>{info.billId ? 'aproximado' : 'estimado, sin facturar'}</small></span></div>}
        {!info && !due && <p className="dim">Sin consumo registrado.</p>}
        {due && <button type="button" className="due-link" onClick={() => nav(`/recibo/${due.id}`)}><span>{due.status === 'pagado' ? 'Recibo pagado' : 'Vence tu recibo'}, {money(due.amount)}</span><ChevronRight size={18} aria-hidden /></button>}
      </section>
      {known.length > 0 && <div className="two-cards"><div className="panel mini"><span><small>{inMonth(today) ? 'En lo que va del mes' : 'Total del mes'}</small><b>{n(total)} {t.unit}</b></span></div><div className="panel mini"><span><small>Promedio por día</small><b>{n(total / known.length)} {t.unit}</b></span></div></div>}
      <p className="dim center">Consumo diario simulado a partir de tus recibos.</p>
    </>
  )
}

const PLACES = ['Casa', 'Depa', 'Oficina', 'Negocio']
const KINDS = [['Para tu casa', ['luz', 'agua', 'gas', 'predio']], ['Para estar conectado', ['internet', 'celular', 'tv']]]
export function Add() {
  const { s, set, say } = useLumo()
  const nav = useNavigate()
  const [type, setType] = useState('luz'), [account, setAccount] = useState(''), [name, setName] = useState(() => (window.location.hash.includes('lugar=') ? '' : inPlace(s).place ?? 'Casa')), [err, setErr] = useState('')
  const [scan, setScan] = useState(() => window.location.hash.includes('escanear'))
  const [help, setHelp] = useState(false), [code, setCode] = useState('')
  const mineP = [...new Set([...PLACES, ...s.services.map((v) => v.name)])]
  const [other, setOther] = useState(() => window.location.hash.includes('lugar='))
  const ready = account.length >= 8
  const n = useRef(s.services.length)
  const example = () => {
    const k = Object.keys(TYPES).find((x) => !s.services.some((v) => v.type === x)) ?? 'luz'
    setType(k); setAccount(String(4400000000 + Math.floor(Math.random() * 99999999))); setErr(''); setCode(''); setScan(false); say(`Usamos un recibo de ejemplo de ${TYPES[k].label}.`)
  }
  const onRead = ({ code, account }) => {
    setScan(false); setErr('')
    if (account) { setAccount(account); setCode(''); say('Leímos el código. Elige el tipo de servicio y revisa el número.') }
    else { setAccount(''); setCode(code); say('Leímos el código. Escribe tu número de cuenta para terminar.') }
  }
  const submit = (e) => {
    e.preventDefault()
    const r = addService(s, { type, account, name })
    if (other && !name.trim()) return setErr('Ponle nombre a la propiedad.')
    if (r.error) return setErr(r.error)
    n.current++; set({ ...r.state, place: s.place ? r.service.name : s.place }); say('Agregaste el servicio y encontramos un recibo.'); nav(`/recibo/${r.bill.id}`, { replace: true })
  }
  return (
    <main className="screen pad">
      <Header title="Agregar servicio" />
      <button type="button" className="card-ink auto scan-c" onClick={() => setScan(true)}><span className="grow"><b>Escanea tu recibo</b><small>Apunta la cámara al código de barras o elige una foto.</small></span><ScanArt /></button>
      <h2 className="title">O elige el tipo</h2>
      <div className="kinds" role="radiogroup" aria-label="Tipo de servicio">{KINDS.map(([title, keys]) => (
        <div key={title} className={`kind-group n${keys.length}`}><h3>{title}</h3>{keys.map((k) => {
          const Icon = ICONS[k], on = type === k, have = s.services.filter((v) => v.type === k).length
          return <button type="button" role="radio" aria-checked={on} key={k} className={`kind t-${k}`} onClick={() => { setType(k); setErr('') }}>
            <Scene type={k} /><i>{on ? <Check size={18} strokeWidth={3} aria-hidden /> : <Icon size={18} aria-hidden />}</i>
            <span><b>{TYPES[k].label}</b>{have > 0 && <small>{have === 1 ? 'Ya tienes 1' : `Ya tienes ${have}`}</small>}</span></button>
        })}</div>))}</div>
      <form className={`stack fill t-${type}`} onSubmit={submit} noValidate>
        <section className="hero-form" aria-label={`Datos de tu recibo de ${TYPES[type].label}`}>
          <Scene type={type} />
          <div className="hf-top"><small>Tu recibo de {type === 'tv' ? 'TV' : TYPES[type].label.toLowerCase()}</small>
            {other ? <input autoFocus aria-label="Nombre del lugar" placeholder="Casa de mamá" maxLength={18} value={name} onChange={(e) => { setName(e.target.value); setErr('') }} /> : <b>{name}</b>}</div>
          <div className="hf-num">
            <div className="between"><label htmlFor="cuenta">{type === 'predio' ? 'Clave catastral' : 'Número de cuenta'}</label><button type="button" className="link" aria-expanded={help} onClick={() => setHelp(!help)}>{help ? 'Ocultar ayuda' : '¿Dónde está?'}</button></div>
            {help && <p className="hf-help">Suele venir en la parte de arriba de tu recibo, cerca de tu nombre y domicilio. Escribe solo los números.</p>}
            <input id="cuenta" inputMode="numeric" autoComplete="off" placeholder="Toca para escribir" value={account} aria-invalid={!!err} aria-describedby="cuenta-nota" onChange={(e) => { setAccount(e.target.value.replace(/\D/g, '').slice(0, 14)); setErr('') }} />
            {code && <p className="hf-help">Tu código es <b className="code-n">{code.replace(/(\d{4})(?=\d)/g, '$1 ')}</b>. Es más largo que una cuenta: copia aquí solo tu número de servicio.</p>}
            <div className={'ticks' + (err ? ' bad' : '')} aria-hidden>{[...Array(14)].map((_, i) => <i key={i} className={(i < account.length ? 'full' : '') + (i === 7 ? ' min' : '')} />)}</div>
            <p id="cuenta-nota" className={err ? 'hf-err' : 'hf-note'} role={err ? 'alert' : undefined}>{ready && !err && <Check size={16} strokeWidth={3} aria-hidden />}{err || (ready ? `Listo, ${account.length} dígitos` : account ? (account.length === 7 ? 'Falta 1 dígito' : `Faltan ${8 - account.length} dígitos`) : 'Entre 8 y 14 dígitos')}</p>
          </div>
          <div className="places" role="group" aria-label="¿De qué lugar es?">{[...mineP, 'Otro'].map((n) => {
            const on = n === 'Otro' ? other : !other && name === n
            return <button type="button" key={n} aria-pressed={on} onClick={() => { if (n !== 'Otro') { setOther(false); setName(n) } else if (!other) { setOther(true); setName('') } }}><Building kind={PLACES.includes(n) ? n : 'Otro'} />{n === 'Otro' ? 'Otra' : n}</button>
          })}</div>
        </section>
        <div className="end"><Button type="submit" kind="theme">Agregar {type === 'tv' ? 'TV' : TYPES[type].label.toLowerCase()}</Button></div>
      </form>
      {scan && <Scanner onClose={() => setScan(false)} onRead={onRead} onExample={example} />}
    </main>
  )
}

export function Profile() {
  const { s, set, say, today } = useLumo()
  const autos = s.services.filter((v) => v.autopay).length
  const [sheet, setSheet] = useState(null)
  const next = () => {
    const r = advanceDay(s); set(r.state)
    say(`Hoy es ${day(addDays(today, 1))}.` + (r.paid.length ? ` Pagamos en automático: ${r.paid.map((b) => title(b, s)).join('; ')}.` : '') + (r.failed.length ? ` No se pudo pagar en automático: ${r.failed.map((b) => title(b, s)).join('; ')}.` : ''), 5000)
  }
  const gen = () => { const r = newBills(s); set(r.state); say(r.count ? `Llegaron ${plural(r.count, 'recibo nuevo', 'recibos nuevos')}.` : 'Todos tus servicios ya tienen un recibo pendiente.') }
  return (
    <>
      <main className="screen pad has-nav">
        <section className="me">
          <div className="me-t"><h1>{s.user.name}</h1><p>{s.user.email}</p></div>
          <div className="hood" aria-hidden>{['Casa', 'Depa', 'Negocio', 'Oficina'].map((k) => <Building key={k} kind={k} />)}</div>
          <dl><div><dd>{s.services.length}</dd><dt>servicios</dt></div><div><dd>{s.payments.length}</dd><dt>pagos hechos</dt></div><div><dd>{pending(s).length}</dd><dt>por pagar</dt></div></dl>
        </section>
        <div className="between"><h2 className="title">Tu cartera</h2><button type="button" className="link" onClick={() => setSheet('m')}>Agregar</button></div>
        <div className="wallet" role="radiogroup" aria-label="Método principal">{s.methods.map((m, k) => { const on = m.id === s.defaultMethod; return (
          <button type="button" role="radio" aria-checked={on} key={m.id} className={`pay-card c${k % 3}`} onClick={() => set({ defaultMethod: m.id })}><Curves />
            <span className="between"><b>{m.label}</b>{on ? <em><Check size={14} strokeWidth={3} aria-hidden />Principal</em> : <small>Usar esta</small>}</span>
            {m.kind === 'tarjeta' ? <svg className="emv" viewBox="0 0 40 30" aria-hidden><rect width="40" height="30" rx="7" fill="#ffd27a" /><path d="M0 10h13v10H0M40 10H27v10h13M13 0v30M27 0v30" fill="none" stroke="#a8761f" strokeWidth="1.4" /></svg> : <Landmark size={30} strokeWidth={1.5} aria-hidden />}
            <span className="between"><span><small>Saldo de prueba</small><strong>{money(m.balance)}</strong></span><span className="last4" aria-label={`Termina en ${m.last4}`}>•••• {m.last4}</span></span></button>) })}
          <button type="button" className="pay-card new" onClick={() => setSheet('m')}><Plus size={28} aria-hidden />Agregar otro método</button></div>
        <section className="auto-c"><div><h2>Pago automático</h2><p>{autos ? `${plural(autos, 'servicio activo', 'servicios activos')}. Se pagan un día antes de vencer.` : 'Toca un servicio y lo pagamos un día antes de que venza.'}</p></div>
          <div className="auto-r">{s.services.map((v) => { const Icon = ICONS[v.type]; return <button type="button" role="switch" aria-checked={v.autopay} key={v.id} className={`t-${v.type}`} aria-label={`Pago automático de ${TYPES[v.type].label}, ${v.name}`} onClick={() => set((x) => ({ ...x, services: x.services.map((y) => (y.id === v.id ? { ...y, autopay: !y.autopay } : y)) }))}><i><Icon size={22} aria-hidden />{v.autopay && <u><Check size={11} strokeWidth={4} aria-hidden /></u>}</i><span>{TYPES[v.type].label}{s.services.filter((y) => y.type === v.type).length > 1 && <small>{v.name}</small>}</span></button> })}</div></section>
        <LookBox />
        <h2 className="title">Simulador</h2>
        <section className="lab">
          <div className="lab-day"><div className="leaf"><small>{monthShort(today)}</small><b>{Number(today.slice(8))}</b></div><p>Hoy, en la simulación, es {fullDay(today)}. Avanza el tiempo para ver qué pasa.</p></div>
          <div className="lab-b"><button type="button" onClick={next}><CalendarDays size={20} aria-hidden />Avanzar un día</button><button type="button" onClick={gen}><ReceiptText size={20} aria-hidden />Traer recibos</button></div>
          <h3>Resultado del próximo pago</h3>
          <div className="lab-o" role="radiogroup" aria-label="Resultado del próximo pago">{[['ok', 'Normal', Check], ['rechazo', 'Rechazado', Ban], ['red', 'Sin red', WifiOff]].map(([k, l, Icon]) => <button type="button" role="radio" aria-checked={s.nextOutcome === k} key={k} onClick={() => set({ nextOutcome: k })}><i><Icon size={20} aria-hidden /></i>{l}</button>)}</div>
          <button type="button" className="link" onClick={() => setSheet('reset')}>Reiniciar la demostración</button></section>
        <Button kind="line" arrow={false} icon={LogOut} onClick={() => set({ session: false })}>Cerrar sesión</Button>
      </main>
      <Nav />
      {sheet === 'm' && <MethodSheet onClose={() => setSheet(null)} />}
      {sheet === 'reset' && <Sheet title="¿Reiniciar la demostración?" onClose={() => setSheet(null)}><p className="muted">Se borran los pagos, servicios, métodos, avisos, presupuesto y gastos divididos. Tu nombre, correo y apariencia se conservan.</p><Button arrow={false} onClick={() => { set((x) => ({ ...seed(), user: x.user, look: x.look, session: true })); setSheet(null); say('Listo, la demostración empezó de nuevo.') }}>Reiniciar</Button></Sheet>}
    </>
  )
}
