-- Lumo: catálogos. Tarifas y precios de ejemplo, los mismos de la app; cámbialos por los reales.
begin;

insert into lumo.tipos_servicio
  (clave, nombre, meses, unidad, tarifa, cargo_fijo, concepto, extra_concepto, extra_centavos, con_iva) values
  ('luz',      'Luz',      2, 'kWh', 150,  1800,  'Energía consumida', null, 0, true),
  ('agua',     'Agua',     1, 'm³',  1000, 4448,  'Agua consumida',    null, 0, true),
  ('gas',      'Gas',      1, 'm³',  1300, 6407,  'Gas consumido',     null, 0, true),
  ('internet', 'Internet', 1, null,  null, 47328, 'Plan mensual',      null, 0, true),
  ('predio',   'Predio',   2, null,  null, 58000, 'Impuesto predial',  'Servicios municipales', 6000, false),
  ('celular',  'Celular',  1, null,  null, 25776, 'Plan mensual',      null, 0, true),
  ('tv',       'TV',       1, null,  null, 36121, 'Plan mensual',      null, 0, true);

insert into lumo.plataformas (nombre, centavos) values
  ('Netflix', 21900), ('Disney+', 24900), ('Max', 17900), ('Prime Video', 9900), ('ViX', 11900), ('YouTube', 15900);

insert into lumo.canales (numero, nombre) values
  (101, 'Noticias'), (201, 'Deportes'), (301, 'Cine'), (341, 'Series'), (401, 'Infantil'),
  (501, 'Cultura'), (601, 'Música'), (641, 'Cocina');

commit;
