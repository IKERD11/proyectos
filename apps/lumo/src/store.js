// Lógica pura de Lumo. Todo es simulado: no hay banco ni servidor.
// Los montos se guardan en centavos para no arrastrar errores de redondeo.

export const TYPES = {
  luz: { label: 'Luz', months: 2, unit: 'kWh', rate: 150, fixed: 1800, line: 'Energía consumida' },
  agua: { label: 'Agua', months: 1, unit: 'm³', rate: 1000, fixed: 4448, line: 'Agua consumida' },
  gas: { label: 'Gas', months: 1, unit: 'm³', rate: 1300, fixed: 6407, line: 'Gas consumido' },
  internet: { label: 'Internet', months: 1, fixed: 47328, line: 'Plan mensual' },
  predio: { label: 'Predio', months: 2, fixed: 58000, line: 'Impuesto predial', extra: ['Servicios municipales', 6000], noTax: true },
  celular: { label: 'Celular', months: 1, fixed: 25776, line: 'Plan mensual' },
  tv: { label: 'TV', months: 1, fixed: 36121, line: 'Plan mensual' },
}

// ---- fechas (AAAA-MM-DD, hora local) ----
const pad = (n) => String(n).padStart(2, '0')
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const toDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d) }
export const addMonths = (s, n) => {
  const d = toDate(s)
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate()
  return iso(new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last)))
}
export const diffDays = (a, b) => Math.round((toDate(a) - toDate(b)) / 864e5)
export const todayOf = (state, now = new Date()) => addDays(iso(now), state.offset)

// ---- recibos ----
export const ANNUAL_OFF = 0.1 // descuento por pagar 6 bimestres de predio juntos
export function charge(type, usage, annual) {
  const t = TYPES[type]
  if (t.noTax) {
    const one = t.fixed + t.extra[1]
    const lines = annual
      ? [{ label: '6 bimestres', amount: one * 6 }, { label: 'Descuento anual 10%', amount: -Math.round(one * 6 * ANNUAL_OFF) }]
      : [{ label: t.line, amount: t.fixed }, { label: t.extra[0], amount: t.extra[1] }]
    return { lines, amount: lines.reduce((a, l) => a + l.amount, 0) }
  }
  const lines = t.unit
    ? [{ label: t.line, amount: Math.round(usage * t.rate) }, { label: 'Cargo fijo', amount: t.fixed }]
    : [{ label: t.line, amount: t.fixed }]
  const base = lines.reduce((a, l) => a + l.amount, 0)
  const tax = Math.round(base * 0.16)
  return { lines: [...lines, { label: 'IVA 16%', amount: tax }], amount: base + tax }
}
const makeBill = (service, due, usage) => ({
  id: `${service.id}-${due}`, serviceId: service.id, due, usage: usage ?? null, status: 'pendiente',
  days: diffDays(due, addMonths(due, -TYPES[service.type].months)), ...charge(service.type, usage),
})

// Cambia un recibo pendiente de predio entre un bimestre y el año completo.
export function setAnnual(state, billId, annual) {
  const bill = state.bills.find((b) => b.id === billId)
  if (bill?.status !== 'pendiente' || serviceOf(state, bill).type !== 'predio' || !!bill.annual === annual) return state
  const next = { ...state, bills: state.bills.map((b) => (b === bill ? { ...b, annual, ...charge('predio', null, annual) } : b)) }
  // cambió el total: las partes se vuelven a repartir por igual
  const names = state.splits?.[billId]?.people.map((p) => p.name)
  return names ? splitEqually(next, billId, names) : next
}
// Completa datos guardados por versiones anteriores de la app.
const EXTRAS = {
  budget: null, place: null, splits: {}, people: [], seen: [], apps: {}, favs: [],
  notify: { on: false, bills: true, usage: true, hour: 9, pct: 25 }, look: { theme: 'auto', size: 1 },
}
export function migrate(state, now = new Date()) {
  if (state.v === 3) return state
  let s = { ...EXTRAS, goals: {}, ...state, v: 3 }
  if (state.v === 1 && !s.services.some((x) => x.type === 'predio')) s = addService(s, { type: 'predio', name: 'Casa', account: '03114207015' }, now).state
  return s
}

export function seed(now = new Date()) {
  const t = iso(now)
  const services = [
    { id: 's1', type: 'luz', name: 'Casa', account: '014288903170', autopay: false },
    { id: 's2', type: 'internet', name: 'Casa', account: '5520917734', autopay: false },
    { id: 's3', type: 'agua', name: 'Casa', account: '8830021456', autopay: false },
    { id: 's4', type: 'gas', name: 'Casa', account: '7712045098', autopay: false },
    { id: 's5', type: 'predio', name: 'Casa', account: '03114207015', autopay: false },
  ]
  const plan = {
    s1: [2, [241, 262, 331, 318, 304, 268]], s2: [6, [0, 0, 0, 0, 0, 0]],
    s3: [9, [12, 13, 16, 15, 15, 14]], s4: [-5, [18, 17, 19, 20, 22, 21]], s5: [16, [0, 0, 0, 0, 0, 0]],
  }
  const state = {
    ...EXTRAS, v: 3, goals: {}, session: false, offset: 0, nextOutcome: 'ok', folio: 204800, defaultMethod: 'm1',
    user: { name: 'Mariana Aguilar', email: 'mariana@correo.mx', phone: '5512345521' },
    methods: [
      { id: 'm1', kind: 'tarjeta', label: 'Visa débito', last4: '4821', balance: 800000 },
      { id: 'm2', kind: 'banco', label: 'Cuenta bancaria', last4: '0937', balance: 32000 },
    ],
    services, bills: [], payments: [], reminders: {},
  }
  for (const s of services) {
    const [offset, usages] = plan[s.id]
    usages.forEach((u, i) => {
      const back = usages.length - 1 - i
      const due = addMonths(addDays(t, offset), -back * TYPES[s.type].months)
      const bill = makeBill(s, due, TYPES[s.type].unit ? u : null)
      if (back > 0 || offset < 0) {
        const at = `${addDays(due, -2)}T10:15`
        const id = `LM-${++state.folio}`
        Object.assign(bill, { status: 'pagado', paymentId: id })
        state.payments.push({ id, billId: bill.id, method: 'Visa débito 4821', amount: bill.amount, at, auto: false })
      }
      state.bills.push(bill)
    })
  }
  return state
}

// ---- consultas ----
export const pending = (s) => s.bills.filter((b) => b.status === 'pendiente').sort((a, b) => a.due.localeCompare(b.due))
export const serviceOf = (s, bill) => s.services.find((x) => x.id === bill.serviceId)
export const historyOf = (s, serviceId) => s.bills.filter((b) => b.serviceId === serviceId).sort((a, b) => a.due.localeCompare(b.due))
export function summary(s, today) {
  const p = pending(s)
  const due = p.reduce((a, b) => a + b.amount, 0)
  const paid = s.payments.filter((x) => x.at.slice(0, 7) === today.slice(0, 7)).reduce((a, x) => a + x.amount, 0)
  return { due, paid, count: p.length, progress: due + paid ? paid / (due + paid) : 1, next: p[0] ?? null }
}

// ---- pago simulado ----
export const ERRORS = {
  saldo: ['Saldo insuficiente', 'Este método no cubre el total. Elige otro o quita algún recibo.'],
  rechazo: ['El banco rechazó el pago', 'No se hizo ningún cargo. Intenta de nuevo o usa otro método.'],
  red: ['Se perdió la conexión', 'El pago no se envió y no se hizo ningún cargo. Revisa tu conexión e intenta de nuevo.'],
  pagado: ['Uno de los recibos ya está pagado', 'No se hizo ningún cargo. Vuelve al inicio para ver tus recibos al día.'],
  datos: ['No encontramos el recibo o el método', 'Vuelve al inicio e intenta de nuevo.'],
}
// Cobra uno o varios recibos en un solo cargo: se pagan todos o ninguno.
export function pay(state, { billIds, methodId, auto = false, now = new Date() }) {
  const ids = [...new Set(billIds)]
  const bills = ids.map((id) => state.bills.find((b) => b.id === id))
  const method = state.methods.find((m) => m.id === methodId)
  if (!method || !bills.length || bills.includes(undefined)) return { state, error: 'datos' }
  if (bills.some((b) => b.status === 'pagado')) return { state, error: 'pagado' }
  if (state.nextOutcome !== 'ok') return { state: { ...state, nextOutcome: 'ok' }, error: state.nextOutcome }
  const total = bills.reduce((a, b) => a + b.amount, 0)
  if (method.balance < total) return { state, error: 'saldo' }
  const at = `${todayOf(state, now)}T${pad(now.getHours())}:${pad(now.getMinutes())}`
  const group = `LM-${state.folio + 1}`
  const payments = bills.map((b, i) => ({
    id: `LM-${state.folio + 1 + i}`, group, billId: b.id, method: `${method.label} ${method.last4}`, amount: b.amount, auto, at,
  }))
  const paidBy = new Map(payments.map((p) => [p.billId, p.id]))
  return {
    payments, group, total,
    state: {
      ...state, folio: state.folio + bills.length, payments: [...state.payments, ...payments],
      bills: state.bills.map((b) => (paidBy.has(b.id) ? { ...b, status: 'pagado', paymentId: paidBy.get(b.id) } : b)),
      methods: state.methods.map((m) => (m.id === methodId ? { ...m, balance: m.balance - total } : m)),
    },
  }
}
export const groupOf = (p) => p.group ?? p.id
export const paymentsIn = (s, group) => s.payments.filter((p) => groupOf(p) === group)

// Paga lo que vence mañana o antes en servicios con pago automático.
export function runAutopay(state, now = new Date()) {
  const today = todayOf(state, now)
  const paid = [], failed = []
  let s = state
  for (const b of pending(state)) {
    if (!serviceOf(state, b).autopay || diffDays(b.due, today) > 1) continue
    const r = pay(s, { billIds: [b.id], methodId: s.defaultMethod, auto: true, now })
    s = r.state
    ;(r.error ? failed : paid).push(b)
  }
  return { state: s, paid, failed }
}
export const advanceDay = (state, now = new Date()) => runAutopay({ ...state, offset: state.offset + 1 }, now)

export function newBills(state, now = new Date()) {
  const today = todayOf(state, now)
  const open = new Set(pending(state).map((b) => b.serviceId))
  const added = state.services.filter((s) => !open.has(s.id)).map((s) => {
    const h = historyOf(state, s.id)
    const last = h.at(-1)
    let due = last ? addMonths(last.due, last.annual ? 12 : TYPES[s.type].months) : addDays(today, 10)
    while (diffDays(due, today) < 3) due = addMonths(due, 1)
    const usage = TYPES[s.type].unit ? Math.max(1, Math.round((last?.usage ?? 15) * (h.length % 2 ? 1.06 : 0.95))) : null
    return makeBill(s, due, usage)
  })
  return { state: { ...state, bills: [...state.bills, ...added] }, count: added.length }
}

export function addService(state, { type, name, account }, now = new Date()) {
  const digits = account.replace(/\D/g, '')
  if (!TYPES[type]) return { state, error: 'Elige el tipo de servicio.' }
  if (digits.length < 8 || digits.length > 14) return { state, error: 'El número de cuenta debe tener entre 8 y 14 dígitos.' }
  if (state.services.some((s) => s.type === type && s.account === digits)) return { state, error: 'Ya agregaste este servicio.' }
  const n = Math.max(0, ...state.services.map((s) => Number(s.id.slice(1)))) + 1
  const service = { id: `s${n}`, type, name: placesOf(state).find((p) => p.toLowerCase() === name.trim().toLowerCase()) ?? (name.trim() || 'Casa'), account: digits, autopay: false }
  const usage = { luz: 210, agua: 13, gas: 18 }[type] ?? null
  const bill = makeBill(service, addDays(todayOf(state, now), 12), usage)
  return { service, bill, state: { ...state, services: [...state.services, service], bills: [...state.bills, bill] } }
}

// ---- consumo por día (simulado) ----
// Reparte lo que midió cada recibo entre los días de su periodo; la suma coincide con el recibo.
// La lectura se toma 10 días antes del vencimiento. Lo posterior va como "sin facturar".
const READ_BEFORE = 10
const weight = (seed, date) => {
  let h = 2166136261
  for (const c of seed + date) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const wd = toDate(date).getDay()
  return (0.7 + ((h >>> 0) % 1000) / 1666) * (wd === 0 || wd === 6 ? 1.25 : 1)
}
export function dailyUsage(state, serviceId, today) {
  const out = new Map() // fecha -> { value, cost, billId }; value en unidades, cost en centavos
  const bills = historyOf(state, serviceId).filter((b) => b.usage != null)
  bills.forEach((b, i) => {
    const start = addDays(bills[i - 1]?.due ?? addMonths(b.due, -TYPES[state.services.find((s) => s.id === serviceId).type].months), -READ_BEFORE)
    const n = diffDays(addDays(b.due, -READ_BEFORE), start)
    const dates = [...Array(n)].map((_, k) => addDays(start, k))
    const ws = dates.map((d) => weight(serviceId, d)), sum = ws.reduce((a, w) => a + w, 0)
    let acc = 0, given = 0
    dates.forEach((d, k) => { // en centésimas, arrastrando el redondeo
      acc += ws[k]
      const upto = Math.round((acc / sum) * b.usage * 100), v = upto - given
      given = upto
      if (d <= today) out.set(d, { value: v / 100, cost: Math.round((v / 100 / b.usage) * b.amount), billId: b.id })
    })
  })
  const last = bills.at(-1)
  if (last) for (let d = addDays(last.due, -READ_BEFORE); d <= today; d = addDays(d, 1)) {
    const value = Math.round((last.usage / last.days) * weight(serviceId, d) * 93) / 100
    out.set(d, { value, cost: Math.round((value / last.usage) * last.amount), billId: null })
  }
  return out
}

// ---- promedio y alertas de consumo ----
// Compara el día con el promedio de los últimos 30, contando ese día.
export function dayStats(data, date) {
  const last = [...data].filter(([d]) => d > addDays(date, -30) && d <= date).map(([, x]) => x.value)
  const avg = last.length ? last.reduce((a, b) => a + b, 0) / last.length : 0
  const value = data.get(date)?.value ?? 0
  return { value, avg, diff: avg ? Math.round((value / avg - 1) * 100) : 0 }
}
export const usageAlerts = (state, date, pct = state.notify.pct) => state.services
  .filter((v) => TYPES[v.type].unit)
  .map((service) => ({ service, ...dayStats(dailyUsage(state, service.id, date), date) }))
  .filter((x) => x.diff >= pct)

// ---- propiedades ----
export const placesOf = (s) => [...new Set(s.services.map((v) => v.name))]
export function inPlace(s) {
  if (!s.place || !placesOf(s).includes(s.place)) return s
  const services = s.services.filter((v) => v.name === s.place), ids = new Set(services.map((v) => v.id))
  const bills = s.bills.filter((b) => ids.has(b.serviceId)), bs = new Set(bills.map((b) => b.id))
  return { ...s, services, bills, payments: s.payments.filter((p) => bs.has(p.billId)) }
}

// ---- presupuesto del mes ----
// Lo pagado este mes más lo que vence este mes (o ya venció) y sigue pendiente.
export function budgetOf(s, today) {
  const month = today.slice(0, 7), add = (l) => l.reduce((a, x) => a + x.amount, 0)
  const spent = add(s.payments.filter((p) => p.at.slice(0, 7) === month))
  const toPay = add(pending(s).filter((b) => b.due.slice(0, 7) <= month))
  const past = [1, 2, 3].map((k) => addMonths(`${month}-01`, -k).slice(0, 7)).map((m) => add(s.payments.filter((p) => p.at.slice(0, 7) === m))).filter(Boolean)
  const usual = past.length ? past.reduce((a, b) => a + b, 0) / past.length : spent + toPay
  return { limit: s.budget, spent, toPay, left: s.budget == null ? null : s.budget - spent - toPay, suggested: Math.max(10000, Math.ceil(usual / 10000) * 10000) }
}

// ---- dividir gastos ----
// Se guardan las demás personas; tu parte es lo que falta para el total.
const billOf = (s, id) => s.bills.find((b) => b.id === id)
const putSplit = (s, id, people, custom) => {
  const splits = { ...s.splits }
  if (people.length) splits[id] = { people, custom }
  else delete splits[id]
  return { ...s, splits, people: [...new Set([...s.people, ...people.map((p) => p.name)])] }
}
export function splitEqually(s, billId, names) {
  const each = Math.floor(billOf(s, billId).amount / (names.length + 1)) // los centavos sobrantes van a tu parte
  return putSplit(s, billId, names.map((name) => ({ name, amount: each, paid: false })), false)
}
export function addPerson(s, billId, raw) {
  const name = raw.trim().replace(/\s+/g, ' '), now = s.splits[billId]?.people ?? []
  if (!name) return { state: s, error: 'Escribe un nombre.' }
  if (now.some((p) => p.name.toLowerCase() === name.toLowerCase())) return { state: s, error: `${name} ya está en este recibo.` }
  if (now.length >= 9) return { state: s, error: 'Puedes dividir entre 10 personas como máximo.' }
  if (now.some((p) => p.paid)) return { state: s, error: 'Alguien ya puso su parte. Desmárcalo para volver a repartir.' }
  return { state: splitEqually(s, billId, [...now.map((p) => p.name), name]) }
}
export function removePerson(s, billId, name) {
  const { people, custom } = s.splits[billId], rest = people.filter((p) => p.name !== name)
  return custom || rest.some((p) => p.paid) ? putSplit(s, billId, rest, custom) : splitEqually(s, billId, rest.map((p) => p.name))
}
export function setPart(s, billId, name, amount) {
  const { people } = s.splits[billId], total = billOf(s, billId).amount
  const others = people.filter((p) => p.name !== name).reduce((a, p) => a + p.amount, 0)
  if (!(amount >= 0) || others + amount > total) return { state: s, error: 'Las partes no pueden sumar más que el recibo.' }
  return { state: putSplit(s, billId, people.map((p) => (p.name === name ? { ...p, amount } : p)), true) }
}
export const togglePaid = (s, billId, name) => {
  const { people, custom } = s.splits[billId]
  return putSplit(s, billId, people.map((p) => (p.name === name ? { ...p, paid: !p.paid } : p)), custom)
}
export function splitOf(s, billId) {
  const x = s.splits[billId]
  if (!x) return null
  const add = (l) => l.reduce((a, p) => a + p.amount, 0), waiting = x.people.filter((p) => !p.paid && p.amount > 0)
  return { ...x, mine: billOf(s, billId).amount - add(x.people), got: add(x.people.filter((p) => p.paid)), owed: add(waiting), waiting }
}
export const openSplits = (s) => Object.keys(s.splits).filter((id) => billOf(s, id)).map((id) => ({ bill: billOf(s, id), ...splitOf(s, id) })).filter((x) => x.owed > 0)

// ---- celular: gigas del periodo (simulado) ----
export const DATA_PLAN = 15
export function dataUsage(state, serviceId, today) {
  const due = historyOf(state, serviceId).at(-1).due
  let start = addMonths(due, -1)
  while (start > today) start = addMonths(start, -1)
  while (addMonths(start, 1) <= today) start = addMonths(start, 1)
  const end = addMonths(start, 1), days = new Map()
  for (let d = start; d <= today; d = addDays(d, 1)) days.set(d, { value: Math.round(weight(serviceId, d) * 38) / 100 })
  const used = Math.round([...days.values()].reduce((a, x) => a + x.value, 0) * 100) / 100
  return { days, used, plan: DATA_PLAN, left: Math.max(0, DATA_PLAN - used), renews: end, daysLeft: diffDays(end, today), projected: (used / days.size) * diffDays(end, start) }
}

// ---- lectura del código de barras ----
// Devuelve el número que se puede usar como cuenta, o solo el código si no se reconoce.
export function readCode(raw) {
  // Un QR con una dirección web u otro texto no es una cuenta, aunque traiga números.
  const code = /^[\d\s-]+$/.test(raw) ? raw.replace(/\D/g, '') : ''
  return code.length >= 8 && code.length <= 14 ? { code, account: code } : { code, account: null }
}
