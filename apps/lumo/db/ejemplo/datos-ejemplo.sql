-- Lumo: la cuenta de demostración de la app (Mariana), con fechas relativas a hoy.
-- Solo para pruebas; no la cargues en la base real.
begin;
set local search_path = lumo;

do $$
declare
  v_u uuid; v_casa uuid; v_visa uuid; v_s uuid; v_r uuid; v_c uuid;
  v_consumo numeric; v_vence date; v_atras int; i int; x record;
begin
  insert into usuarios (nombre, correo, telefono) values ('Mariana Aguilar', 'mariana@correo.mx', '5512345521') returning id into v_u;
  insert into preferencias (usuario_id) values (v_u);
  insert into propiedades (usuario_id, nombre) values (v_u, 'Casa') returning id into v_casa;
  insert into metodos_pago (usuario_id, clase, etiqueta, ultimos4, saldo, es_principal)
    values (v_u, 'tarjeta', 'Visa débito', '4821', 800000, true) returning id into v_visa;
  insert into metodos_pago (usuario_id, clase, etiqueta, ultimos4, saldo)
    values (v_u, 'banco', 'Cuenta bancaria', '0937', 32000);

  for x in select * from (values
    ('luz',      '014288903170', 2,  array[241, 262, 331, 318, 304, 268]),
    ('internet', '5520917734',   6,  null),
    ('agua',     '8830021456',   9,  array[12, 13, 16, 15, 15, 14]),
    ('gas',      '7712045098',   -5, array[18, 17, 19, 20, 22, 21]),
    ('predio',   '03114207015',  16, null)) as v(tipo, cuenta, en_dias, consumos)
  loop
    insert into servicios (usuario_id, propiedad_id, tipo, cuenta) values (v_u, v_casa, x.tipo, x.cuenta) returning id into v_s;
    for i in 1..6 loop
      v_atras := (6 - i) * (select meses from tipos_servicio where clave = x.tipo);
      v_vence := (hoy() + x.en_dias - make_interval(months => v_atras))::date;
      v_consumo := x.consumos[i];
      v_r := crear_recibo(v_s, v_vence, v_consumo);
      if v_atras > 0 or x.en_dias < 0 then -- los anteriores ya se pagaron, dos días antes de vencer
        insert into cobros (usuario_id, metodo_id, metodo_texto, total, clave, pagado_en)
          select v_u, v_visa, 'Visa débito 4821', total, 'ejemplo-' || v_r, (v_vence - 2 + time '10:15') at time zone 'America/Mexico_City'
          from recibos where id = v_r returning id into v_c;
        insert into pagos (cobro_id, usuario_id, recibo_id, centavos) select v_c, v_u, v_r, total from recibos where id = v_r;
        update recibos set estado = 'pagado' where id = v_r;
      end if;
    end loop;
  end loop;

  -- Consumo diario: reparte cada recibo entre sus días (la lectura es 10 días antes de vencer).
  -- La suma coincide con el recibo. Es un reparto inventado, no una medición.
  insert into consumo_diario (servicio_id, fecha, cantidad)
  select servicio_id, fecha, hasta - coalesce(lag(hasta) over (partition by id order by fecha), 0)
  from (
    select b.id, b.servicio_id, f.fecha,
           round(b.consumo * sum(f.peso) over (partition by b.id order by f.fecha) / sum(f.peso) over (partition by b.id), 2) as hasta
    from recibos b
    cross join lateral (
      select g::date as fecha, (1 + 0.35 * sin(extract(doy from g)::float * 1.7))::numeric
             * case when extract(isodow from g) > 5 then 1.25 else 1 end as peso
      from generate_series((b.vence - b.dias - 10)::timestamp, (b.vence - 11)::timestamp, interval '1 day') g
    ) f
    where b.usuario_id = v_u and b.consumo is not null
  ) q
  on conflict do nothing;
  delete from consumo_diario c using servicios s where s.id = c.servicio_id and s.usuario_id = v_u and c.fecha > hoy();
end $$;

commit;
