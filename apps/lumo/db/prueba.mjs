// Corre los scripts en un PostgreSQL temporal y los compara con las reglas de la app.
import test, { before } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as L from '../src/store.js'
const { PGlite } = await import(process.env.PGLITE ?? '@electric-sql/pglite')

const db = new PGlite()
const sql = (f) => readFileSync(new URL(f, import.meta.url), 'utf8')
const all = async (q, p) => (await db.query(q, p)).rows
const one = async (q, p) => Object.values((await all(q, p))[0])[0]
// Cada prueba deshace sus cambios.
const prueba = (name, fn) => test(name, async () => { await db.exec('begin'); try { await fn() } finally { await db.exec('rollback') } })
const falla = async (msg, q, p) => {
  await db.exec('savepoint x')
  await assert.rejects(db.query(q, p), (e) => (msg instanceof RegExp ? msg.test(e.message) : e.message === msg) || assert.fail(e.message))
  await db.exec('rollback to x')
}
let u, visa, banco, hoy, app
const pend = (tipo) => one('select recibo_id from lumo.recibos_por_pagar where usuario_id=$1 and tipo=$2', [u, tipo])
const pagar = (ids, m, k) => one('select lumo.pagar($1,$2,$3,$4)', [u, ids, m, k])
const saldo = async () => Number(await one('select saldo from lumo.metodos_pago where id=$1', [visa]))

before(async () => {
  for (const f of ['01-esquema', '02-catalogos', '03-funciones', '04-permisos', 'ejemplo/datos-ejemplo']) await db.exec(sql(`./${f}.sql`))
  u = await one('select id from lumo.usuarios')
  visa = await one("select id from lumo.metodos_pago where clase='tarjeta'")
  banco = await one("select id from lumo.metodos_pago where clase='banco'")
  hoy = await one('select lumo.hoy()::text')
  app = L.seed(new Date(`${hoy}T12:00:00`))
})

prueba('el desglose es igual al de la app', async () => {
  for (const [tipo, t] of Object.entries(L.TYPES)) for (const uso of t.unit ? [0, 1, 13, 21, 268, 333] : [null]) for (const anual of tipo === 'predio' ? [false, true] : [false]) {
    const rows = await all('select concepto as label, centavos as amount from lumo.desglose($1,$2,$3) order by orden', [tipo, uso, anual])
    assert.deepEqual(rows, L.charge(tipo, uso, anual).lines, `${tipo} ${uso}`)
  }
})
prueba('la cuenta de ejemplo es igual a la de la app', async () => {
  const rows = await all(`select s.tipo, b.vence::text as due, b.dias as days, b.total as amount, b.estado as status, b.consumo::float as usage
    from lumo.recibos b join lumo.servicios s on s.id=b.servicio_id`)
  const mine = app.bills.map((b) => ({ tipo: L.serviceOf(app, b).type, due: b.due, days: b.days, amount: b.amount, status: b.status, usage: b.usage }))
  const k = (a, b) => (a.tipo + a.due).localeCompare(b.tipo + b.due)
  assert.deepEqual(rows.sort(k), mine.sort(k))
  assert.equal(await one('select count(*)::int from lumo.pagos'), app.payments.length)
  const b = L.budgetOf(app, hoy), [m] = await all('select * from lumo.presupuesto_del_mes')
  assert.deepEqual([Number(m.pagado), Number(m.por_pagar)], [b.spent, b.toPay])
})
prueba('el consumo diario suma lo que dice cada recibo', async () => {
  assert.equal(await one(`select count(*)::int from (select b.id from lumo.recibos b join lumo.consumo_diario c on c.servicio_id=b.servicio_id
    and c.fecha between b.vence-b.dias-10 and b.vence-11 where b.estado='pagado' group by b.id having sum(c.cantidad)<>b.consumo) x`), 0)
  assert.ok(await one('select count(*)::int from lumo.consumo_diario') > 500)
})
prueba('pagar cobra una vez, junta recibos y repetir la clave no cobra', async () => {
  const ids = [await pend('luz'), await pend('agua')], c = await pagar(ids, visa, 'k1')
  assert.equal(await saldo(), 800000 - 48720 - 21400)
  assert.equal(await pagar(ids, visa, 'k1'), c)
  assert.equal(await saldo(), 800000 - 48720 - 21400)
  assert.equal(await one('select count(*)::int from lumo.pagos where cobro_id=$1', [c]), 2)
  await falla('pagado', 'select lumo.pagar($1,$2,$3,$4)', [u, ids, visa, 'k2'])
})
prueba('un pago que falla no deja nada a medias', async () => {
  const luz = await pend('luz'), gas = await one("select b.id from lumo.recibos b join lumo.servicios s on s.id=b.servicio_id where s.tipo='gas' limit 1")
  await falla('saldo', 'select lumo.pagar($1,$2,$3,$4)', [u, [luz], banco, 'k'])
  await falla('pagado', 'select lumo.pagar($1,$2,$3,$4)', [u, [luz, gas], visa, 'k'])
  await falla('datos', 'select lumo.pagar($1,$2,$3,$4)', [u, [], visa, 'k'])
  await falla('datos', 'select lumo.pagar($1,$2,$3,$4)', [u, [luz, luz.replace(/^.{8}/, '00000000')], visa, 'k'])
  assert.equal(await saldo(), 800000)
})
prueba('un usuario no puede usar lo de otro', async () => {
  const o = await one("insert into lumo.usuarios(nombre,correo) values('Otro','otro@correo.mx') returning id")
  await falla('datos', 'select lumo.pagar($1,$2,$3,$4)', [o, [await pend('luz')], visa, 'k'])
  await falla(/foreign key/, "insert into lumo.servicios(usuario_id,propiedad_id,tipo,cuenta) select $1,id,'tv','12345678' from lumo.propiedades", [o])
  await falla('datos', 'select lumo.elegir_metodo($1,$2)', [o, visa])
})
prueba('predio anual con descuento y partes repartidas otra vez', async () => {
  const id = await pend('predio')
  const p = (await all("insert into lumo.personas(usuario_id,nombre) values($1,'Ana'),($1,'Luis') returning id", [u])).map((x) => x.id)
  await db.query('select lumo.dividir_igual($1,$2,$3)', [u, id, p])
  await db.query('select lumo.cambiar_anual($1,$2,true)', [u, id])
  const total = L.charge('predio', null, true).amount, [d] = await all('select * from lumo.cuentas_divididas')
  assert.equal(d.total, total)
  assert.equal(Number(d.me_deben), Math.floor(total / 3) * 2)
  await falla('partes_exceden_total', 'update lumo.divisiones set centavos=$1 where persona_id=$2', [total, p[0]])
})
prueba('el pago automático solo cobra lo que toca y no se repite', async () => {
  await db.exec("update lumo.servicios set pago_automatico=true where tipo in ('luz','agua')")
  assert.equal((await all('select * from lumo.cobrar_automaticos()')).length, 0)
  const r = await all('select * from lumo.cobrar_automaticos(lumo.hoy()+1)')
  assert.deepEqual([r.length, r[0].error], [1, null])
  assert.equal((await all('select * from lumo.cobrar_automaticos(lumo.hoy()+1)')).length, 0)
  await db.query('select lumo.elegir_metodo($1,$2)', [u, banco])
  await db.exec('update lumo.metodos_pago set saldo=0')
  assert.equal((await all('select * from lumo.cobrar_automaticos(lumo.hoy()+8)'))[0].error, 'saldo')
})
prueba('lumo_app trabaja con funciones y no toca el dinero directo', async () => {
  const luz = await pend('luz'), agua = await pend('agua')
  await db.exec('set local role lumo_app')
  await pagar([luz], visa, 'k')
  const p = await one("insert into lumo.personas(usuario_id,nombre) values($1,'Ana') returning id", [u])
  await db.query('insert into lumo.divisiones(recibo_id,persona_id,usuario_id,centavos) values($1,$2,$3,100)', [agua, p, u])
  await db.query('update lumo.recibos set recordar=true where id=$1', [agua])
  await db.query("insert into lumo.servicios(usuario_id,propiedad_id,tipo,cuenta) select $1,id,'tv','12345678' from lumo.propiedades", [u])
  for (const q of ['update lumo.metodos_pago set saldo=1', 'update lumo.recibos set total=1', 'delete from lumo.pagos', 'update lumo.cobros set total=1'])
    await falla(/permission denied/, q)
})
prueba('datos inválidos se rechazan', async () => {
  await falla(/check/, "insert into lumo.servicios(usuario_id,propiedad_id,tipo,cuenta) select $1,id,'tv','123' from lumo.propiedades", [u])
  await falla(/unique/, "insert into lumo.servicios(usuario_id,propiedad_id,tipo,cuenta) select $1,id,'luz','014288903170' from lumo.propiedades", [u])
  await falla(/unique/, "insert into lumo.usuarios(nombre,correo) values('X','MARIANA@correo.mx')")
})
