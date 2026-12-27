// Qué avisar y cuándo. Solo calcula; mostrarlo es tarea de native.js y de la pantalla Avisos.
import { TYPES, addDays, budgetOf, diffDays, openSplits, pending, placesOf, serviceOf, toDate, usageAlerts } from './store.js'

const mxn = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', currencyDisplay: 'narrowSymbol' })
const money = (c) => mxn.format(c / 100)
const plain = (t) => (t === 'tv' ? 'TV' : TYPES[t].label.toLowerCase())
const what = (s, v) => `Tu ${plain(v.type)}${placesOf(s).length > 1 ? ` de ${v.name}` : ''}`
const HINT = { luz: 'Revisa si dejaste algo encendido.', agua: 'Revisa si hay una fuga.', gas: 'Revisa la estufa y el calentador. Si huele a gas, cierra la llave y sal de casa.' }

// Con los avisos activados se recuerda todo, salvo lo que se quite; apagados, solo lo que se pida.
export const reminds = (s, billId) => (s.notify.on && s.notify.bills ? s.reminders[billId] !== false : s.reminders[billId] === true)

export const usageNotice = (s, date, { service: v, diff }) => ({
  id: `uso-${v.id}-${date}`, kind: 'uso', type: v.type, path: `/servicio/${v.id}`,
  title: `${diff}% más ${v.type} que tu promedio`, body: `${placesOf(s).length > 1 ? `En ${v.name}. ` : ''}${HINT[v.type]}`,
})
const billNotice = (s, b, days) => {
  const v = serviceOf(s, b)
  if (v.autopay && days === 1) return null // ese día se paga solo
  const when = days < 0 ? 'ya venció' : days === 0 ? 'vence hoy' : days === 1 ? 'vence mañana' : `vence en ${days} días`
  return { id: `vence-${b.id}-${days < 0 ? 'x' : days}`, kind: 'vence', type: v.type, path: `/pagar/${b.id}`, title: `${what(s, v)} ${when}, ${money(b.amount)}`, body: v.autopay ? 'El pago automático está activo.' : 'Toca para pagar.' }
}
// Avisos que tocan en un día: vencimientos de mañana y de hoy, y consumo raro.
export function noticesOn(s, date) {
  const out = pending(s).filter((b) => reminds(s, b.id)).map((b) => [b, diffDays(b.due, date)]).filter(([, n]) => n === 0 || n === 1).map(([b, n]) => billNotice(s, b, n)).filter(Boolean)
  if (s.notify.on && s.notify.usage) out.push(...usageAlerts(s, date).map((x) => usageNotice(s, date, x)))
  return out
}
// Programa del teléfono: vencimientos a la hora elegida y consumo a las 8 de la noche, durante 45 y 7 días.
export function schedule(s, today, now = new Date()) {
  const out = []
  for (let i = 0; i <= 45; i++) {
    const date = addDays(today, i)
    const list = i < 7 ? noticesOn(s, date) : noticesOn({ ...s, notify: { ...s.notify, usage: false } }, date)
    for (const n of list) {
      const at = toDate(addDays(date, -s.offset)) // la fecha simulada puede ir adelantada
      at.setHours(n.kind === 'uso' ? 20 : s.notify.hour, 0, 0, 0)
      if (at > now) out.push({ ...n, at })
    }
  }
  return out
}
// Lista de la campana: todo lo que conviene ver hoy.
export function inbox(s, today) {
  const bills = pending(s).filter((b) => diffDays(b.due, today) <= 7).map((b) => billNotice(s, b, diffDays(b.due, today)) ?? { id: `auto-${b.id}`, kind: 'vence', type: serviceOf(s, b).type, path: `/recibo/${b.id}`, title: `${what(s, serviceOf(s, b))} vence mañana, ${money(b.amount)}`, body: 'Lo cubre el pago automático.' })
  const m = budgetOf(s, today), month = today.slice(0, 7)
  const budget = m.limit != null && m.left < 0 ? [{ id: `tope-${month}`, kind: 'tope', path: '/', title: `Te pasas ${money(-m.left)} de tu presupuesto`, body: 'Cuenta lo pagado y lo que vence este mes.' }] : []
  const owed = openSplits(s).filter((x) => x.bill.status === 'pagado').map((x) => ({ id: `debe-${x.bill.id}`, kind: 'debe', type: serviceOf(s, x.bill).type, path: `/dividir/${x.bill.id}`, title: `Te deben ${money(x.owed)} de ${plain(serviceOf(s, x.bill).type)}`, body: `Falta ${x.waiting.map((p) => p.name).join(', ')}.` }))
  return [...bills, ...usageAlerts(s, today).map((x) => usageNotice(s, today, x)), ...budget, ...owed]
}
