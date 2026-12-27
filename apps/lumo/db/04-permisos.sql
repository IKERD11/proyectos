-- Lumo: permisos del servidor de la app.
-- lumo_app no puede tocar saldos, totales, cobros ni pagos: para eso usa las funciones.
-- Los roles son de todo el servidor de PostgreSQL, por eso puede existir ya.
begin;

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'lumo_app') then create role lumo_app nologin; end if;
end $$;

grant usage on schema lumo to lumo_app;
grant select on all tables in schema lumo to lumo_app;

grant insert, update, delete on lumo.preferencias, lumo.propiedades, lumo.personas, lumo.consumo_diario,
  lumo.avisos_vistos, lumo.servicio_plataformas, lumo.canales_favoritos, lumo.divisiones to lumo_app;
grant insert (nombre, correo, telefono, clave_hash), update (nombre, correo, telefono, clave_hash, presupuesto) on lumo.usuarios to lumo_app;
grant insert (usuario_id, propiedad_id, tipo, cuenta, plan_gb), update (propiedad_id, pago_automatico, meta_litros, plan_gb) on lumo.servicios to lumo_app;
grant insert (usuario_id, clase, etiqueta, ultimos4, referencia, es_principal), update (etiqueta, activo) on lumo.metodos_pago to lumo_app;
grant update (recordar) on lumo.recibos to lumo_app;

revoke execute on all functions in schema lumo from public;
grant execute on all functions in schema lumo to lumo_app;

commit;
