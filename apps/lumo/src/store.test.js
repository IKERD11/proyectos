import test from 'node:test'
import assert from 'node:assert/strict'
import * as L from './store.js'
import * as A from './avisos.js'
const now = new Date(2026, 11, 26, 9, 41)
const luz = (s) => L.pending(s).find((b) => b.serviceId === 's1')

test('los datos iniciales cuadran', () => {
  const s = L.seed(now)
  assert.equal(s.bills.length, 30)
  assert.equal(new Set(s.bills.map((b) => b.id)).size, 30)
  assert.equal(L.summary(s, '2026-12-26').due, 48720 + 54900 + 21400 + 64000)
  for (const b of s.bills) assert.equal(b.lines.reduce((a, l) => a + l.amount, 0), b.amount)
})
test('pagar descuenta el saldo una sola vez', () => {
  const s = L.seed(now), id = luz(s).id
  const r = L.pay(s, { billIds: [id], methodId: 'm1', now })
  assert.equal(r.total, 48720)
  assert.equal(r.state.methods[0].balance, 800000 - 48720)
  const again = L.pay(r.state, { billIds: [id], methodId: 'm1', now })
  assert.equal(again.error, 'pagado')
  assert.equal(again.state, r.state)
})
test('un pago fallido no cobra', () => {
  const s = L.seed(now), billIds = [luz(s).id]
  assert.equal(L.pay(s, { billIds, methodId: 'm2', now }).error, 'saldo')
  for (const o of ['rechazo', 'red']) {
    const r = L.pay({ ...s, nextOutcome: o }, { billIds, methodId: 'm1', now })
    assert.equal(r.error, o)
    assert.equal(r.state.methods[0].balance, 800000)
    assert.ok(!L.pay(r.state, { billIds, methodId: 'm1', now }).error)
  }
})
test('el pago automático corre un día antes de vencer', () => {
  let s = L.seed(now)
  s = { ...s, services: s.services.map((x) => ({ ...x, autopay: x.id === 's1' })) }
  assert.equal(L.runAutopay(s, now).paid.length, 0)
  const r = L.advanceDay(s, now)
  assert.equal(r.paid.length, 1)
  assert.equal(r.state.payments.at(-1).at.slice(0, 10), '2026-12-27')
})
test('agregar servicio valida y no duplica', () => {
  const s = L.seed(now)
  assert.ok(L.addService(s, { type: 'agua', name: '', account: '123' }, now).error)
  const r = L.addService(s, { type: 'tv', name: 'Sala', account: '1234 5678' }, now)
  assert.equal(r.bill.amount, 41900)
  assert.ok(L.addService(r.state, { type: 'tv', name: '', account: '12345678' }, now).error)
})
test('los recibos nuevos solo salen para servicios al corriente', () => {
  const s = L.seed(now), r = L.newBills(s, now)
  assert.equal(r.count, 1)
  assert.equal(L.newBills(r.state, now).count, 0)
  assert.equal(L.addMonths('2026-12-31', 2), '2027-02-28')
})
test('varios recibos se pagan en un solo cargo', () => {
  const s = L.seed(now), billIds = L.pending(s).map((b) => b.id)
  const r = L.pay(s, { billIds, methodId: 'm1', now })
  assert.equal(r.total, 189020)
  assert.equal(r.state.methods[0].balance, 800000 - 189020)
  assert.equal(L.pending(r.state).length, 0)
  assert.equal(L.paymentsIn(r.state, r.group).length, 4)
  assert.equal(new Set(r.state.payments.map((p) => p.id)).size, r.state.payments.length)
  assert.equal(L.pay(s, { billIds: [billIds[0], billIds[0]], methodId: 'm1', now }).total, 48720)
})
test('si uno no se puede pagar, no se paga ninguno', () => {
  const s = L.seed(now), billIds = L.pending(s).map((b) => b.id)
  assert.equal(L.pay(s, { billIds, methodId: 'm2', now }).error, 'saldo')
  const one = L.pay(s, { billIds: [billIds[1]], methodId: 'm1', now }).state
  const r = L.pay(one, { billIds, methodId: 'm1', now })
  assert.equal(r.error, 'pagado')
  assert.equal(L.pending(r.state).length, 3)
})
test('el consumo diario suma lo mismo que el recibo', () => {
  const s = L.seed(now), today = '2026-12-26'
  for (const id of ['s1', 's3', 's4']) {
    const map = L.dailyUsage(s, id, today)
    for (const b of L.historyOf(s, id)) {
      const sum = [...map.values()].filter((v) => v.billId === b.id).reduce((a, v) => a + Math.round(v.value * 100), 0)
      if (L.addDays(b.due, -10) <= today) assert.equal(sum, b.usage * 100, b.id)
    }
    assert.ok([...map.values()].every((v) => v.value > 0))
    assert.ok(map.has(today) && !map.has('2026-12-27'))
    const first = [...map.keys()].sort()[0]
    assert.equal(map.size, L.diffDays(today, first) + 1, 'sin huecos')
  }
})
test('el predio se paga por bimestre o por año con descuento', () => {
  const s = L.seed(now), id = L.pending(s).find((b) => b.serviceId === 's5').id
  const amount = (x) => x.bills.find((b) => b.id === id).amount
  const y = L.setAnnual(s, id, true)
  assert.equal(amount(s), 64000)
  assert.equal(amount(y), 345600)
  assert.equal(amount(L.setAnnual(y, id, false)), 64000)
  const paid = L.pay(y, { billIds: [id], methodId: 'm1', now }).state
  assert.equal(L.setAnnual(paid, id, false).bills.find((b) => b.id === id).amount, 345600)
  const next = L.newBills(paid, now).state.bills.find((b) => b.serviceId === 's5' && b.status === 'pendiente')
  assert.equal(next.due, L.addMonths(id.slice(3), 12))
})
test('los datos de la versión anterior reciben el predio sin perder nada', () => {
  const s = L.seed(now)
  const old = { ...s, v: 1, services: s.services.slice(0, 4), bills: s.bills.filter((b) => b.serviceId !== 's5') }
  const m = L.migrate(old, now)
  assert.equal(m.services.length, 5)
  assert.equal(m.bills.length, old.bills.length + 1)
  assert.equal(L.migrate(m, now), m)
})
const T = '2026-12-26', on = (s, x = {}) => ({ ...s, notify: { ...s.notify, on: true, ...x } })
test('los datos de la versión 2 se conservan y reciben lo nuevo', () => {
  const { budget, place, splits, people, seen, apps, favs, notify, look, ...rest } = L.seed(now)
  const m = L.migrate({ ...rest, v: 2, goals: { s3: 400 } }, now)
  assert.equal(m.v, 3); assert.equal(m.goals.s3, 400); assert.equal(m.bills.length, 30); assert.equal(m.notify.hour, 9); assert.equal(m.budget, null)
})
test('los avisos se programan un día antes y el mismo día, con monto y ruta', () => {
  const s = on(L.seed(now), { usage: false }), id = luz(s).id
  assert.equal(A.schedule(L.seed(now), T, now).length, 0, 'apagados')
  const mine = A.schedule(s, T, now).filter((n) => n.path === `/pagar/${id}`)
  assert.deepEqual(mine.map((n) => n.title), ['Tu luz vence mañana, $487.20', 'Tu luz vence hoy, $487.20'])
  assert.deepEqual(mine.map((n) => n.at.toString().slice(4, 21)), ['Dec 27 2026 09:00', 'Dec 28 2026 09:00'])
  const paid = L.pay(s, { billIds: [id], methodId: 'm1', now }).state
  assert.equal(A.schedule(paid, T, now).some((n) => n.path === `/pagar/${id}`), false)
  const one = A.schedule({ ...L.seed(now), reminders: { [id]: true } }, T, now)
  assert.equal(one.length, 2, 'recordatorio suelto')
  assert.equal(A.schedule({ ...s, reminders: { [id]: false } }, T, now).some((n) => n.path === `/pagar/${id}`), false)
})
test('con la fecha adelantada el aviso cae en el día real correcto', () => {
  const s = { ...on(L.seed(now), { usage: false }), offset: 1 }, id = luz(s).id
  const mine = A.schedule(s, '2026-12-27', now).filter((n) => n.path === `/pagar/${id}`)
  assert.deepEqual(mine.map((n) => n.at.getDate()), [27])
})
test('el consumo raro avisa a partir del porcentaje elegido', () => {
  const s = L.seed(now), a = L.usageAlerts(s, T)
  assert.deepEqual(a.map((x) => [x.service.type, x.diff]), [['agua', 31]])
  assert.equal(L.usageAlerts(s, T, 50).length, 0)
  assert.equal(A.usageNotice(s, T, a[0]).title, '31% más agua que tu promedio')
})
test('el presupuesto suma lo pagado y lo que vence este mes', () => {
  const s = L.seed(now), b = L.budgetOf(s, T)
  assert.equal(b.left, null); assert.equal(b.spent, 22560 + 39100); assert.equal(b.toPay, 48720)
  assert.equal(L.budgetOf({ ...s, budget: 100000 }, T).left, 100000 - 61660 - 48720)
  assert.ok(A.inbox({ ...s, budget: 100000 }, T).some((n) => n.kind === 'tope'))
})
test('dividir reparte exacto y registra quién puso', () => {
  let s = L.seed(now); const id = luz(s).id
  for (const n of ['Ana', ' Luis ']) s = L.addPerson(s, id, n).state
  let d = L.splitOf(s, id)
  assert.deepEqual([d.mine, ...d.people.map((p) => p.amount)], [16240, 16240, 16240])
  assert.ok(L.addPerson(s, id, 'ana').error); assert.ok(L.addPerson(s, id, ' ').error)
  s = L.togglePaid(s, id, 'Ana'); d = L.splitOf(s, id)
  assert.equal(d.got, 16240); assert.equal(d.owed, 16240)
  assert.ok(L.addPerson(s, id, 'Eva').error)
  assert.ok(L.setPart(s, id, 'Luis', 40000).error)
  s = L.setPart(s, id, 'Luis', 10001).state; d = L.splitOf(s, id)
  assert.equal(d.mine + 16240 + 10001, 48720)
  s = L.removePerson(L.removePerson(s, id, 'Luis'), id, 'Ana')
  assert.equal(L.splitOf(s, id), null); assert.deepEqual(s.people, ['Ana', 'Luis'])
  const three = ['a', 'b', 'c', 'd', 'e', 'f'].reduce((x, n) => L.addPerson(x, id, n).state, L.seed(now)), q = L.splitOf(three, id)
  assert.equal(q.mine + q.people.reduce((a, p) => a + p.amount, 0), 48720)
})
test('cambiar el predio a anual vuelve a repartir', () => {
  let s = L.seed(now); const id = L.pending(s).find((b) => b.serviceId === 's5').id
  s = L.setAnnual(L.addPerson(s, id, 'Ana').state, id, true)
  assert.equal(L.splitOf(s, id).mine, 172800)
})
test('cada propiedad ve solo lo suyo', () => {
  let s = L.addService(L.seed(now), { type: 'luz', name: 'Oficina', account: '99887766' }, now).state
  s = L.addService(s, { type: 'internet', name: 'oficina', account: '99887767' }, now).state
  assert.deepEqual(L.placesOf(s), ['Casa', 'Oficina'])
  const o = L.inPlace({ ...s, place: 'Oficina' })
  assert.equal(o.services.length, 2); assert.equal(L.pending(o).length, 2); assert.equal(o.payments.length, 0)
  assert.equal(L.inPlace({ ...s, place: 'Otra' }).services.length, 7)
  assert.match(A.inbox(s, T)[0].title, /^Tu luz de Casa vence en 2 días/)
})
test('los gigas del celular van dentro del periodo', () => {
  const s = L.addService(L.seed(now), { type: 'celular', name: 'Casa', account: '5512345678' }, now)
  const d = L.dataUsage(s.state, s.service.id, T)
  assert.ok(d.used > 0 && d.used < d.plan); assert.ok(d.daysLeft > 0 && d.daysLeft <= 31); assert.ok(d.days.has(T))
})
test('el código de barras solo llena cuentas válidas', () => {
  assert.equal(L.readCode('0142 8890 3170').account, '014288903170')
  assert.equal(L.readCode('1'.repeat(30)).account, null)
  assert.equal(L.readCode('abc').account, null)
  assert.deepEqual(L.readCode('https://ejemplo.mx/?id=014288903171'), { code: '', account: null })
})
