# Base de datos de Lumo

PostgreSQL 14 o posterior. Todo queda dentro del esquema `lumo`. Se corren una vez y en este orden:

1. `01-esquema.sql`: tablas y reglas
2. `02-catalogos.sql`: tipos de servicio, tarifas, plataformas y canales
3. `03-funciones.sql`: recibos, pagos, dividir gastos y consultas
4. `04-permisos.sql`: rol `lumo_app` para el servidor
5. `ejemplo/datos-ejemplo.sql`: cuenta de Mariana, solo para pruebas

Cada archivo se aplica completo o no se aplica.

    psql "<conexión>" -v ON_ERROR_STOP=1 -f 01-esquema.sql -f 02-catalogos.sql -f 03-funciones.sql -f 04-permisos.sql

## Uso desde el servidor

    select lumo.pagar(usuario, array[recibo1, recibo2], metodo, 'clave-unica');   -- devuelve el cobro
    select * from lumo.cobrar_automaticos();                                      -- una vez al día
    select * from lumo.recibos_por_pagar where usuario_id = $1 order by vence;

- La clave de `pagar` la crea la app en cada intento. Si se pierde la conexión y se repite, no se cobra dos veces.
- Errores: `saldo`, `pagado` y `datos` (los de la app), `partes_exceden_total` y `maximo_personas`.
- El usuario con el que se conecta el servidor necesita el rol: `grant lumo_app to mi_usuario;`
- El servidor debe filtrar siempre por el usuario que inició sesión. La base no sabe quién es.
- La app nunca se conecta directo a la base: necesita un servidor en medio.

## Antes de cobrar dinero real

El saldo de `metodos_pago` es simulado. Con un proveedor de pagos, el cobro lo confirma el proveedor y `pagar` debe cambiar para registrar ese resultado.

## Prueba

`npm run test:db` corre todo en una base temporal y compara con `src/store.js`.
