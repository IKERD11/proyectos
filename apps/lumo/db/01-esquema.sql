-- Lumo: tablas. PostgreSQL 14 o posterior.
-- El dinero va en centavos (enteros), igual que en la app.
begin;

create schema lumo;
set local search_path = lumo;

-- ---- catálogos ----
create table tipos_servicio (
  clave          text primary key,
  nombre         text not null,
  meses          smallint not null check (meses > 0),          -- cada cuánto llega el recibo
  unidad         text,                                         -- kWh, m³; vacío si es cuota fija
  tarifa         integer check (tarifa >= 0),                  -- centavos por unidad
  cargo_fijo     integer not null check (cargo_fijo >= 0),
  concepto       text not null,
  extra_concepto text,
  extra_centavos integer not null default 0 check (extra_centavos >= 0),
  con_iva        boolean not null default true,
  check ((unidad is null) = (tarifa is null))
);

create table plataformas (                                     -- streaming, solo informativo
  id       smallint generated always as identity primary key,
  nombre   text not null unique,
  centavos integer not null check (centavos >= 0)              -- precio al mes
);

create table canales (
  numero smallint primary key,
  nombre text not null
);

-- ---- personas y casas ----
create table usuarios (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null check (btrim(nombre) <> ''),
  correo      text not null check (correo ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  telefono    text check (telefono ~ '^\d{10}$'),
  clave_hash  text,                                            -- solo el hash (argon2 o bcrypt), nunca la contraseña
  presupuesto integer check (presupuesto > 0),                 -- límite del mes; vacío = sin límite
  creado_en   timestamptz not null default now()
);
create unique index usuarios_correo on usuarios (lower(correo));

create table preferencias (
  usuario_id     uuid primary key references usuarios on delete cascade,
  avisos         boolean not null default false,
  aviso_recibos  boolean not null default true,
  aviso_consumo  boolean not null default true,
  aviso_hora     smallint not null default 9 check (aviso_hora between 0 and 23),
  aviso_pct      smallint not null default 25 check (aviso_pct > 0), -- % arriba del promedio
  tema           text not null default 'auto' check (tema in ('auto', 'light', 'dark')),
  tamano_letra   numeric(3,2) not null default 1 check (tamano_letra between 1 and 2)
);

create table propiedades (
  id         uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuarios on delete cascade,
  nombre     text not null check (btrim(nombre) <> ''),
  unique (id, usuario_id)
);
create unique index propiedades_nombre on propiedades (usuario_id, lower(nombre));

create table metodos_pago (
  id           uuid primary key default gen_random_uuid(),
  usuario_id   uuid not null references usuarios on delete cascade,
  clase        text not null check (clase in ('tarjeta', 'banco')),
  etiqueta     text not null check (btrim(etiqueta) <> ''),
  ultimos4     text not null check (ultimos4 ~ '^\d{4}$'),     -- nunca el número completo ni el CVV
  referencia   text,                                           -- identificador que entrega el proveedor de pagos
  saldo        bigint not null default 0 check (saldo >= 0),   -- saldo simulado, como en la app
  es_principal boolean not null default false,
  activo       boolean not null default true,
  creado_en    timestamptz not null default now(),
  unique (id, usuario_id)
);
create unique index metodos_un_principal on metodos_pago (usuario_id) where es_principal;

-- ---- servicios y recibos ----
-- Las llaves dobles (id, usuario_id) impiden mezclar datos de dos usuarios.
create table servicios (
  id              uuid primary key default gen_random_uuid(),
  usuario_id      uuid not null references usuarios on delete cascade,
  propiedad_id    uuid not null,
  tipo            text not null references tipos_servicio,
  cuenta          text not null check (cuenta ~ '^\d{8,14}$'),
  pago_automatico boolean not null default false,
  meta_litros     integer check (meta_litros between 50 and 5000), -- meta diaria de agua
  plan_gb         smallint check (plan_gb > 0),                    -- gigas del plan de celular
  creado_en       timestamptz not null default now(),
  unique (usuario_id, tipo, cuenta),
  unique (id, usuario_id),
  foreign key (propiedad_id, usuario_id) references propiedades (id, usuario_id),
  check (meta_litros is null or tipo = 'agua'),
  check (plan_gb is null or tipo = 'celular')
);
create index servicios_propiedad on servicios (propiedad_id);

create table recibos (
  id          uuid primary key default gen_random_uuid(),
  servicio_id uuid not null,
  usuario_id  uuid not null,
  vence       date not null,
  dias        smallint not null check (dias > 0),              -- días que cubre
  consumo     numeric(12,2) check (consumo >= 0),
  anual       boolean not null default false,                  -- predio: 6 bimestres juntos
  total       integer not null check (total >= 0),
  estado      text not null default 'pendiente' check (estado in ('pendiente', 'pagado')),
  recordar    boolean,                                         -- vacío = lo que digan las preferencias
  creado_en   timestamptz not null default now(),
  unique (servicio_id, vence),
  unique (id, usuario_id),
  foreign key (servicio_id, usuario_id) references servicios (id, usuario_id) on delete cascade
);
create index recibos_pendientes on recibos (usuario_id, vence) where estado = 'pendiente';

create table recibo_conceptos (
  recibo_id uuid not null references recibos on delete cascade,
  orden     smallint not null,
  concepto  text not null,
  centavos  integer not null,                                  -- negativo si es descuento
  primary key (recibo_id, orden)
);

-- ---- pagos ----
-- Un cobro es un solo cargo al método; puede pagar varios recibos.
create sequence folios start 204801;

create table cobros (
  id           uuid primary key default gen_random_uuid(),
  usuario_id   uuid not null references usuarios,
  metodo_id    uuid not null,
  metodo_texto text not null,                                  -- cómo se llamaba el método al pagar
  total        integer not null check (total > 0),
  automatico   boolean not null default false,
  clave        text not null,                                  -- la manda la app; repetirla no vuelve a cobrar
  pagado_en    timestamptz not null default now(),
  unique (usuario_id, clave),
  unique (id, usuario_id),
  foreign key (metodo_id, usuario_id) references metodos_pago (id, usuario_id)
);
create index cobros_fecha on cobros (usuario_id, pagado_en);

create table pagos (
  folio      text primary key default 'LM-' || nextval('lumo.folios'),
  cobro_id   uuid not null,
  usuario_id uuid not null,
  recibo_id  uuid not null unique,                             -- un recibo se paga una sola vez
  centavos   integer not null check (centavos >= 0),
  foreign key (cobro_id, usuario_id) references cobros (id, usuario_id),
  foreign key (recibo_id, usuario_id) references recibos (id, usuario_id)
);
create index pagos_cobro on pagos (cobro_id);

-- ---- consumo por día ----
create table consumo_diario (                                  -- kWh, m³ o GB según el servicio
  servicio_id uuid not null references servicios on delete cascade,
  fecha       date not null,
  cantidad    numeric(12,2) not null check (cantidad >= 0),
  primary key (servicio_id, fecha)
);

-- ---- dividir gastos ----
create table personas (
  id         uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuarios on delete cascade,
  nombre     text not null check (btrim(nombre) <> ''),
  unique (id, usuario_id)
);
create unique index personas_nombre on personas (usuario_id, lower(nombre));

create table divisiones (                                      -- lo que falta para el total es la parte del usuario
  recibo_id  uuid not null,
  persona_id uuid not null,
  usuario_id uuid not null,
  centavos   integer not null check (centavos >= 0),
  pagado     boolean not null default false,
  primary key (recibo_id, persona_id),
  foreign key (recibo_id, usuario_id) references recibos (id, usuario_id) on delete cascade,
  foreign key (persona_id, usuario_id) references personas (id, usuario_id) on delete cascade
);
create index divisiones_persona on divisiones (persona_id);

-- ---- avisos y TV ----
create table avisos_vistos (
  usuario_id uuid not null references usuarios on delete cascade,
  aviso      text not null,                                    -- identificador que arma la app
  visto_en   timestamptz not null default now(),
  primary key (usuario_id, aviso)
);

create table servicio_plataformas (
  servicio_id   uuid not null references servicios on delete cascade,
  plataforma_id smallint not null references plataformas on delete cascade,
  primary key (servicio_id, plataforma_id)
);

create table canales_favoritos (
  usuario_id uuid not null references usuarios on delete cascade,
  canal      smallint not null references canales on delete cascade,
  primary key (usuario_id, canal)
);

commit;
