-- Lumo: reglas de recibos y pagos. Son las mismas de src/store.js.
-- Los errores usan las claves de la app: saldo, pagado, datos.
begin;
set local search_path = lumo;

create function hoy() returns date language sql stable
as $$ select (now() at time zone 'America/Mexico_City')::date $$;

-- Desglose de un recibo.
create function desglose(p_tipo text, p_consumo numeric, p_anual boolean default false)
returns table (orden smallint, concepto text, centavos integer)
language plpgsql stable set search_path = lumo, pg_temp as $$
declare t tipos_servicio; v_base integer; v_uno integer;
begin
  select * into t from tipos_servicio where clave = p_tipo;
  if not found or (t.unidad is not null and p_consumo is null) or (p_anual and p_tipo <> 'predio') then
    raise exception 'datos';
  end if;
  if p_anual then
    v_uno := t.cargo_fijo + t.extra_centavos;
    return query values
      (1::smallint, '6 bimestres'::text, v_uno * 6),
      (2::smallint, 'Descuento anual 10%'::text, -round(v_uno * 6 * 0.1)::integer);
    return;
  end if;
  if t.unidad is not null then
    v_base := round(p_consumo * t.tarifa)::integer;
    return query values (1::smallint, t.concepto, v_base), (2::smallint, 'Cargo fijo'::text, t.cargo_fijo);
    v_base := v_base + t.cargo_fijo;
  else
    v_base := t.cargo_fijo;
    return query values (1::smallint, t.concepto, t.cargo_fijo);
  end if;
  if t.extra_centavos > 0 then
    return query values (3::smallint, t.extra_concepto, t.extra_centavos);
    v_base := v_base + t.extra_centavos;
  end if;
  if t.con_iva then
    return query values (4::smallint, 'IVA 16%'::text, round(v_base * 0.16)::integer);
  end if;
end $$;

-- Crea un recibo con su desglose.
create function crear_recibo(p_servicio uuid, p_vence date, p_consumo numeric default null)
returns uuid language plpgsql security definer set search_path = lumo, pg_temp as $$
declare s servicios; t tipos_servicio; v_id uuid;
begin
  select * into s from servicios where id = p_servicio;
  if not found or p_vence is null then raise exception 'datos'; end if;
  select * into t from tipos_servicio where clave = s.tipo;
  insert into recibos (servicio_id, usuario_id, vence, dias, consumo, total)
  select s.id, s.usuario_id, p_vence, p_vence - (p_vence - make_interval(months => t.meses))::date,
         case when t.unidad is not null then p_consumo end, sum(d.centavos)
  from desglose(s.tipo, p_consumo) d
  returning id into v_id;
  insert into recibo_conceptos select v_id, d.* from desglose(s.tipo, p_consumo) d;
  return v_id;
end $$;

-- Reparte un recibo por igual. Los centavos que sobran quedan en la parte del usuario.
create function dividir_igual(p_usuario uuid, p_recibo uuid, p_personas uuid[])
returns void language plpgsql security definer set search_path = lumo, pg_temp as $$
declare v_total integer; v_ids uuid[];
begin
  select total into v_total from recibos where id = p_recibo and usuario_id = p_usuario for update;
  if not found then raise exception 'datos'; end if;
  select coalesce(array_agg(distinct x), '{}') into v_ids from unnest(p_personas) x;
  if cardinality(v_ids) > 9 then raise exception 'maximo_personas'; end if;
  if (select count(*) from personas where id = any (v_ids) and usuario_id = p_usuario) <> cardinality(v_ids) then
    raise exception 'datos';
  end if;
  delete from divisiones where recibo_id = p_recibo;
  insert into divisiones (recibo_id, persona_id, usuario_id, centavos)
  select p_recibo, x, p_usuario, v_total / (cardinality(v_ids) + 1) from unnest(v_ids) x;
end $$;

-- Predio: cambia un recibo pendiente entre un bimestre y el año completo.
create function cambiar_anual(p_usuario uuid, p_recibo uuid, p_anual boolean)
returns void language plpgsql security definer set search_path = lumo, pg_temp as $$
declare r recibos; v_personas uuid[];
begin
  select * into r from recibos where id = p_recibo and usuario_id = p_usuario for update;
  if not found or p_anual is null
     or not exists (select 1 from servicios where id = r.servicio_id and tipo = 'predio') then
    raise exception 'datos';
  end if;
  if r.estado = 'pagado' then raise exception 'pagado'; end if;
  if r.anual = p_anual then return; end if;
  delete from recibo_conceptos where recibo_id = r.id;
  insert into recibo_conceptos select r.id, d.* from desglose('predio', null, p_anual) d;
  -- cambió el total: las partes se vuelven a repartir por igual
  select array_agg(persona_id) into v_personas from divisiones where recibo_id = r.id;
  delete from divisiones where recibo_id = r.id;
  update recibos set anual = p_anual,
    total = (select sum(centavos) from recibo_conceptos where recibo_id = r.id)
  where id = r.id;
  if v_personas is not null then perform dividir_igual(p_usuario, r.id, v_personas); end if;
end $$;

-- Las partes no pueden sumar más que el recibo.
create function revisar_division() returns trigger
language plpgsql set search_path = lumo, pg_temp as $$
declare v_total integer;
begin
  select total into v_total from recibos where id = new.recibo_id for update;
  if (select sum(centavos) from divisiones where recibo_id = new.recibo_id) > v_total then
    raise exception 'partes_exceden_total';
  end if;
  return null;
end $$;
create trigger divisiones_total after insert or update of centavos, recibo_id on divisiones
for each row execute function revisar_division();

-- Paga uno o varios recibos en un solo cargo: todos o ninguno.
-- p_clave: identificador único de cada intento; si se repite, devuelve el cobro que ya existía.
create function pagar(p_usuario uuid, p_recibos uuid[], p_metodo uuid, p_clave text, p_automatico boolean default false)
returns uuid language plpgsql security definer set search_path = lumo, pg_temp as $$
declare m metodos_pago; v_ids uuid[]; v_total bigint; v_cobro uuid;
begin
  if coalesce(p_clave, '') = '' then raise exception 'datos'; end if;
  -- los cobros de un mismo usuario pasan de uno en uno
  perform 1 from usuarios where id = p_usuario for no key update;
  if not found then raise exception 'datos'; end if;
  select id into v_cobro from cobros where usuario_id = p_usuario and clave = p_clave;
  if found then return v_cobro; end if;

  select * into m from metodos_pago where id = p_metodo and usuario_id = p_usuario and activo for update;
  if not found then raise exception 'datos'; end if;
  select coalesce(array_agg(distinct x), '{}') into v_ids from unnest(p_recibos) x;
  perform 1 from recibos where id = any (v_ids) and usuario_id = p_usuario order by id for update;
  if cardinality(v_ids) = 0
     or (select count(*) from recibos where id = any (v_ids) and usuario_id = p_usuario) <> cardinality(v_ids) then
    raise exception 'datos';
  end if;
  if exists (select 1 from recibos where id = any (v_ids) and estado = 'pagado') then raise exception 'pagado'; end if;
  select sum(total) into v_total from recibos where id = any (v_ids);
  if m.saldo < v_total then raise exception 'saldo'; end if;

  update metodos_pago set saldo = saldo - v_total where id = m.id;
  insert into cobros (usuario_id, metodo_id, metodo_texto, total, automatico, clave)
  values (p_usuario, m.id, m.etiqueta || ' ' || m.ultimos4, v_total, p_automatico, p_clave)
  returning id into v_cobro;
  insert into pagos (cobro_id, usuario_id, recibo_id, centavos)
  select v_cobro, p_usuario, id, total from recibos where id = any (v_ids) order by vence;
  update recibos set estado = 'pagado' where id = any (v_ids);
  return v_cobro;
end $$;

-- Cambia el método principal, que es el que usa el pago automático.
create function elegir_metodo(p_usuario uuid, p_metodo uuid)
returns void language plpgsql security definer set search_path = lumo, pg_temp as $$
begin
  if not exists (select 1 from metodos_pago where id = p_metodo and usuario_id = p_usuario and activo) then
    raise exception 'datos';
  end if;
  update metodos_pago set es_principal = false where usuario_id = p_usuario and es_principal and id <> p_metodo;
  update metodos_pago set es_principal = true where id = p_metodo;
end $$;

-- Tarea diaria: paga lo que vence mañana o antes en servicios con pago automático.
-- Un recibo que falla no detiene a los demás. Se puede correr varias veces al día.
create function cobrar_automaticos(p_hoy date default lumo.hoy())
returns table (recibo_id uuid, cobro_id uuid, error text)
language plpgsql security definer set search_path = lumo, pg_temp as $$
declare r record;
begin
  for r in
    select b.id, b.usuario_id, m.id as metodo
    from recibos b
    join servicios s on s.id = b.servicio_id and s.pago_automatico
    left join metodos_pago m on m.usuario_id = b.usuario_id and m.es_principal and m.activo
    where b.estado = 'pendiente' and b.vence <= p_hoy + 1
    order by b.usuario_id, b.vence, b.id
  loop
    recibo_id := r.id; cobro_id := null; error := null;
    begin
      cobro_id := pagar(r.usuario_id, array[r.id], r.metodo, 'auto-' || r.id, true);
    exception when raise_exception then error := sqlerrm;
    end;
    return next;
  end loop;
end $$;

-- ---- consultas ----
create view recibos_por_pagar as
select b.usuario_id, b.id as recibo_id, s.id as servicio_id, s.tipo, t.nombre as servicio, p.nombre as propiedad,
       b.vence, b.vence - hoy() as faltan_dias, b.total, s.pago_automatico
from recibos b
join servicios s on s.id = b.servicio_id
join tipos_servicio t on t.clave = s.tipo
join propiedades p on p.id = s.propiedad_id
where b.estado = 'pendiente';

create view presupuesto_del_mes as
select u.id as usuario_id, u.presupuesto as limite, g.pagado, d.por_pagar,
       u.presupuesto - g.pagado - d.por_pagar as queda
from usuarios u
cross join lateral (
  select coalesce(sum(c.total), 0)::bigint as pagado from cobros c
  where c.usuario_id = u.id and date_trunc('month', c.pagado_en at time zone 'America/Mexico_City') = date_trunc('month', hoy()::timestamp)
) g
cross join lateral (
  select coalesce(sum(b.total), 0)::bigint as por_pagar from recibos b
  where b.usuario_id = u.id and b.estado = 'pendiente' and b.vence < (date_trunc('month', hoy()::timestamp) + interval '1 month')::date
) d;

create view cuentas_divididas as
select b.usuario_id, b.id as recibo_id, b.total,
       b.total - sum(d.centavos) as mi_parte,
       coalesce(sum(d.centavos) filter (where d.pagado), 0) as recibido,
       coalesce(sum(d.centavos) filter (where not d.pagado), 0) as me_deben
from recibos b join divisiones d on d.recibo_id = b.id
group by b.id;

commit;
