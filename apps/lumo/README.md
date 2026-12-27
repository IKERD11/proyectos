[← Todos los proyectos](../../README.md)

# Lumo

App para pagar los servicios de la casa: luz, agua, gas, internet, predio, celular y TV. Muestra qué vence, cuánto se consume cada día y cuánto se gasta al mes. Funciona en el navegador y como app de Android.

> **Es una demostración.** Los pagos, los recibos y el consumo son simulados: no hay banco ni cobros reales. Los datos se guardan en el dispositivo.

<table><tr>
<td align="center" width="25%"><img src="docs/pantallas/bienvenida.webp" width="200" alt="Bienvenida"><br><sub>Bienvenida</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/inicio.webp" width="200" alt="Inicio"><br><sub>Inicio</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/luz.webp" width="200" alt="Luz"><br><sub>Luz</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/oscuro-inicio.webp" width="200" alt="Modo oscuro"><br><sub>Modo oscuro</sub></td>
</tr></table>

[Ver las 42 pantallas en una lámina](docs/pantallas/todas.webp)

## Contenido

- [Qué puedes hacer](#qué-puedes-hacer)
- [Cómo funciona](#cómo-funciona): [mapa](#mapa-de-la-app), [pagos](#cómo-se-hace-un-pago), [recibos](#vida-de-un-recibo), [escáner](#agregar-un-servicio-con-el-escáner), [avisos](#cómo-se-programan-los-avisos)
- [Pantallas](#pantallas)
- [Correr el proyecto](#correr-el-proyecto)
- [Android](#android)
- [Cómo está hecho](#cómo-está-hecho)
- [Base de datos](#base-de-datos)
- [Pruebas](#pruebas)
- [Qué es simulado y qué falta](#qué-es-simulado-y-qué-falta)

## Qué puedes hacer

| | |
| --- | --- |
| **Pagar** | Uno o varios recibos en un solo cargo, a mano o en automático |
| **Entender tu consumo** | Luz, agua y gas por recibo y por día, con alertas cuando sube |
| **Cuidar el gasto** | Presupuesto del mes y gastos divididos con otras personas |
| **Organizar varias casas** | Cada propiedad por separado o todas juntas |
| **Agregar servicios** | Escribiendo la cuenta o escaneando el código de barras |
| **Adaptarla a ti** | Tema claro u oscuro y tres tamaños de letra |

## Cómo funciona

### Mapa de la app

Las rutas principales:

```mermaid
flowchart TD
  B[Bienvenida] --> R[Crear cuenta]
  B --> E[Iniciar sesión]
  E --> O[Recuperar acceso]
  R --> C[Código SMS]
  C --> I
  E --> I([Inicio])
  I --> RE[Recibos]
  I --> CO[Consumo]
  I --> SE[Apartado del servicio]
  I --> AG[Agregar servicio]
  I --> AV[Avisos]
  I --> PE[Perfil]
  RE --> DE[Detalle del recibo]
  SE --> DE
  AG --> DE
  DE --> DI[Dividir recibo]
  DE --> PA[Confirmar pago]
  RE --> PA
  PA --> CM[Comprobante]
```

### Cómo se hace un pago

Un pago se completa o no se cobra nada. No hay cobros a medias.

```mermaid
flowchart TD
  A[Eliges recibos y método] --> B{¿Los recibos siguen<br>pendientes?}
  B -- No --> X1[Avisa que uno<br>ya está pagado]
  B -- Sí --> D{¿El banco responde<br>y acepta?}
  D -- No --> X3[Rechazado<br>o sin conexión]
  X3 -. Intentar de nuevo .-> A
  D -- Sí --> F{¿Alcanza<br>el saldo?}
  F -- No --> X4[Saldo insuficiente]
  F -- Sí --> G[Un solo cargo<br>por el total]
  G --> H[Todos los recibos<br>quedan pagados]
  H --> K([Comprobante con folio])
```

La respuesta del banco es simulada: en Perfil se elige si el siguiente pago sale bien, se rechaza o se queda sin red.

**Pago automático.** Al abrir la app se pagan los recibos que vencen mañana o antes, si su servicio lo tiene activado. Se usa el método principal. Si un pago falla, los demás continúan.

### Vida de un recibo

```mermaid
stateDiagram-v2
  [*] --> Pendiente: llega el recibo
  Pendiente --> Pendiente: el pago falla
  Pendiente --> Vencido: pasa la fecha
  Vencido --> Pagado: se paga
  Pendiente --> Pagado: se paga
  Pagado --> [*]
```

Un recibo vencido se puede pagar igual que uno pendiente; la app no agrega recargos.

- **Predio:** mientras está pendiente se puede cambiar entre un bimestre y el año completo, que junta 6 bimestres con 10% de descuento.
- **Recibo dividido:** se reparte entre hasta 10 personas. Los centavos que sobran quedan en tu parte. Si cambia el total del predio, se vuelve a repartir por igual.
- **Presupuesto:** suma lo pagado en el mes y lo que vence ese mes o ya venció.

### Agregar un servicio con el escáner

```mermaid
flowchart TD
  A[Cámara o foto] --> B{¿Qué leyó?}
  B -- Nada --> A
  B -- "Otro tipo de código" --> C[Avisa que no es<br>un código de recibo]
  C --> A
  B -- "De 8 a 14 dígitos" --> D[Llena el número de cuenta]
  B -- "Más de 14 dígitos" --> E[Muestra el código y pide<br>escribir la cuenta]
  D --> F[Eliges el tipo<br>y la propiedad]
  E --> F
  F --> G{¿La cuenta es válida<br>y no está repetida?}
  G -- No --> F
  G -- Sí --> H([Servicio agregado<br>con su primer recibo])
```

La imagen se lee en el teléfono y no se guarda.

### Cómo se programan los avisos

Cada vez que cambia un recibo, un servicio o una preferencia, la app borra los avisos programados y los vuelve a calcular.

```mermaid
flowchart TD
  A[Cambia algo<br>en la app] --> B[Calcula los avisos]
  B --> C[Vencimientos<br>próximos 45 días]
  B --> D[Consumo alto<br>próximos 7 días]
  C --> E[A la hora elegida:<br>un día antes y el mismo día]
  D --> F[A las 8 de la noche]
  E --> G[(Notificaciones<br>de Android)]
  F --> G
  G --> H([Al tocarla, abre<br>el recibo o el servicio])
```

El consumo es alto cuando supera el promedio de los últimos 30 días por el porcentaje elegido: 15, 25 o 40%. Si el recibo se paga en automático, no se avisa un día antes.

## Pantallas

### Acceso

Crear cuenta, entrar, recuperar la contraseña y confirmar el celular con un código. El SMS es simulado: el código aparece en la misma pantalla. Para entrar sirve cualquier contraseña de 8 caracteres; no uses una real.

<table><tr>
<td align="center" width="25%"><img src="docs/pantallas/iniciar-sesion.webp" width="200" alt="Iniciar sesión"><br><sub>Iniciar sesión</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/crear-cuenta.webp" width="200" alt="Crear cuenta"><br><sub>Crear cuenta</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/recuperar-acceso.webp" width="200" alt="Recuperar acceso"><br><sub>Recuperar acceso</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/codigo-sms.webp" width="200" alt="Código SMS"><br><sub>Código SMS</sub></td>
</tr></table>

### Inicio

Reúne el total por pagar, la semana con sus vencimientos, las alertas de consumo, el presupuesto y los accesos a cada servicio. Con más de una propiedad (casa, oficina, negocio) se puede ver cada una por separado o todas juntas.

<table><tr>
<td align="center" width="25%"><img src="docs/pantallas/inicio.webp" width="200" alt="Inicio"><br><sub>Inicio</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/propiedades.webp" width="200" alt="Varias propiedades"><br><sub>Varias propiedades</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/presupuesto.webp" width="200" alt="Presupuesto del mes"><br><sub>Presupuesto del mes</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/cambiar-limite.webp" width="200" alt="Cambiar el límite"><br><sub>Cambiar el límite</sub></td>
</tr></table>

### Recibos y pagos

Se paga un recibo o varios en un solo cargo. El detalle muestra el desglose, el historial y los datos del servicio. Al terminar hay un comprobante para descargar o compartir.

<table><tr>
<td align="center" width="25%"><img src="docs/pantallas/recibos.webp" width="200" alt="Pendientes"><br><sub>Pendientes</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/pagar-varios.webp" width="200" alt="Pagar varios"><br><sub>Pagar varios</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/recibos-pagados.webp" width="200" alt="Pagados"><br><sub>Pagados</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/detalle-recibo.webp" width="200" alt="Detalle del recibo"><br><sub>Detalle del recibo</sub></td>
</tr></table>

<table><tr>
<td align="center" width="33%"><img src="docs/pantallas/confirmar-pago.webp" width="200" alt="Confirmar pago"><br><sub>Confirmar pago</sub></td>
<td align="center" width="33%"><img src="docs/pantallas/comprobante.webp" width="200" alt="Comprobante"><br><sub>Comprobante</sub></td>
<td align="center" width="33%"><img src="docs/pantallas/dividir-recibo.webp" width="200" alt="Dividir un recibo"><br><sub>Dividir un recibo</sub></td>
</tr></table>

**Dividir un recibo** reparte el total entre hasta 10 personas y lleva la cuenta de quién ya puso su parte. Es solo una lista: Lumo no les cobra ni les avisa.

### Un apartado para cada servicio

Cada servicio tiene su propio diseño y sus herramientas.

<table><tr>
<td align="center" width="25%"><img src="docs/pantallas/luz.webp" width="200" alt="Luz"><br><sub>Luz</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/agua.webp" width="200" alt="Agua"><br><sub>Agua</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/gas.webp" width="200" alt="Gas"><br><sub>Gas</sub></td>
<td align="center" width="25%"><img src="docs/pantallas/internet.webp" width="200" alt="Internet"><br><sub>Internet</sub></td>
</tr></table>

<table><tr>
<td align="center" width="33%"><img src="docs/pantallas/predio.webp" width="200" alt="Predio"><br><sub>Predio</sub></td>
<td align="center" width="33%"><img src="docs/pantallas/celular.webp" width="200" alt="Celular"><br><sub>Celular</sub></td>
<td align="center" width="33%"><img src="docs/pantallas/tv.webp" width="200" alt="TV"><br><sub>TV</sub></td>
</tr></table>

| Servicio | Qué ofrece |
| --- | --- |
| Luz | Consumo de los últimos 7 días y qué aparatos gastan más |
| Agua | Consumo en litros y meta diaria |
| Gas | Consumo de los últimos 7 días y calendario |
| Internet | Medidor de velocidad (simulado) |
| Predio | Pago por bimestre o por año, con 10% de descuento |
| Celular | Gigas usados, los que quedan y si alcanzan hasta renovar |
| TV | Plataformas contratadas, gasto total y canales favoritos |

<table><tr>
<td align="center" width="33%"><img src="docs/pantallas/gigas.webp" width="200" alt="Gigas del celular"><br><sub>Gigas del celular</sub></td>
<td align="center" width="33%"><img src="docs/pantallas/plataformas.webp" width="200" alt="Plataformas"><br><sub>Plataformas</sub></td>
<td align="center" width="33%"><img src="docs/pantallas/canales.webp" width="200" alt="Canales favoritos"><br><sub>Canales favoritos</sub></td>
</tr></table>

### Consumo

Compara los últimos recibos de luz, agua y gas. El calendario muestra el consumo y el costo de cada día.

<table><tr>
<td align="center" width="33%"><img src="docs/pantallas/consumo-luz.webp" width="200" alt="Luz"><br><sub>Luz</sub></td>
<td align="center" width="33%"><img src="docs/pantallas/consumo-agua.webp" width="200" alt="Agua"><br><sub>Agua</sub></td>
<td align="center" width="33%"><img src="docs/pantallas/consumo-gas.webp" width="200" alt="Gas"><br><sub>Gas</sub></td>
</tr></table>

<table><tr>
<td align="center" width="50%"><img src="docs/pantallas/calendario.webp" width="200" alt="Calendario"><br><sub>Calendario</sub></td>
<td align="center" width="50%"><img src="docs/pantallas/gasto-por-servicio.webp" width="200" alt="Gasto por servicio"><br><sub>Gasto por servicio</sub></td>
</tr></table>

### Agregar un servicio

Se elige el tipo y se escribe el número de cuenta, o se escanea el código de barras con la cámara o desde una foto.

<table><tr>
<td align="center" width="33%"><img src="docs/pantallas/elegir-tipo.webp" width="200" alt="Elegir el tipo"><br><sub>Elegir el tipo</sub></td>
<td align="center" width="33%"><img src="docs/pantallas/datos-recibo.webp" width="200" alt="Datos del recibo"><br><sub>Datos del recibo</sub></td>
<td align="center" width="33%"><img src="docs/pantallas/escanear.webp" width="200" alt="Escanear"><br><sub>Escanear</sub></td>
</tr></table>

### Avisos

Recuerda los vencimientos un día antes y el mismo día, a la hora elegida. También avisa cuando el consumo de un día supera el promedio de los últimos 30. En Android llegan aunque la app esté cerrada; en el navegador solo se ve una muestra.

<table><tr>
<td align="center" width="50%"><img src="docs/pantallas/avisos.webp" width="200" alt="Avisos"><br><sub>Avisos</sub></td>
<td align="center" width="50%"><img src="docs/pantallas/muestra-aviso.webp" width="200" alt="Muestra de un aviso"><br><sub>Muestra de un aviso</sub></td>
</tr></table>

### Perfil, apariencia y simulador

El perfil guarda los métodos de pago y el pago automático de cada servicio. La apariencia incluye tema claro u oscuro y tres tamaños de letra. El simulador adelanta los días, trae recibos nuevos y hace fallar el siguiente pago, para mostrar la app sin esperar.

<table><tr>
<td align="center" width="33%"><img src="docs/pantallas/perfil.webp" width="200" alt="Cartera y pago automático"><br><sub>Cartera y pago automático</sub></td>
<td align="center" width="33%"><img src="docs/pantallas/tema-y-letra.webp" width="200" alt="Tema y letra"><br><sub>Tema y letra</sub></td>
<td align="center" width="33%"><img src="docs/pantallas/simulador.webp" width="200" alt="Simulador"><br><sub>Simulador</sub></td>
</tr></table>

### Modo oscuro

<table><tr>
<td align="center" width="33%"><img src="docs/pantallas/oscuro-inicio.webp" width="200" alt="Inicio"><br><sub>Inicio</sub></td>
<td align="center" width="33%"><img src="docs/pantallas/oscuro-recibos.webp" width="200" alt="Recibos"><br><sub>Recibos</sub></td>
<td align="center" width="33%"><img src="docs/pantallas/oscuro-agua.webp" width="200" alt="Agua"><br><sub>Agua</sub></td>
</tr></table>

## Correr el proyecto

Necesitas [Node.js](https://nodejs.org) en una versión reciente.

```bash
git clone -c core.longpaths=true https://github.com/IKERD11/proyectos.git
cd proyectos/apps/lumo
npm install
npm run dev      # http://localhost:5199
npm run build    # versión para publicar, en dist/
```

Trae una cuenta de ejemplo: toca **Entrar** y escribe cualquier contraseña de 8 caracteres. Para volver a empezar: Perfil, **Reiniciar la demostración**.

## Android

`android/` es un proyecto de [Capacitor](https://capacitorjs.com) con la misma app, para Android 8.0 o posterior. Necesitas JDK 21 y el SDK de Android.

```bash
npm run android  # deja el APK en android/app/build/outputs/apk/debug/
```

- Ese comando está escrito para Windows. También puedes correr `npm run build` y `npx cap sync android`, y abrir la carpeta `android` en Android Studio.
- En Windows usa una carpeta con ruta corta, por ejemplo `C:\proyectos\lumo`. Las rutas muy largas hacen fallar la compilación.
- El identificador es `com.lumo.pagos`. Cámbialo antes de publicar; después ya no se puede.
- Android puede entregar los avisos con algunos minutos de diferencia.

## Cómo está hecho

React 19, React Router y Vite. Capacitor para Android, ZXing para leer códigos de barras y Lucide para los iconos.

Las reglas están separadas de las pantallas. Por eso se pueden probar solas y son las mismas en el navegador y en Android.

```mermaid
flowchart TD
  subgraph UI [Lo que se ve]
    P[Pantallas<br>auth, pages, services, extras]
    U[Piezas y dibujos<br>ui, arte, styles]
  end
  subgraph EST [Estado]
    C[ctx.jsx]
  end
  subgraph REG [Reglas]
    S[store.js<br>recibos, pagos, consumo]
    A[avisos.js<br>qué avisar y cuándo]
  end
  subgraph DIS [Dispositivo]
    L[(Almacenamiento local)]
    N[native.js<br>notificaciones, compartir, guardar]
  end
  U --- P
  P <--> C
  C --> S
  C --> A
  A --> S
  C <--> L
  C --> N
```

El diagrama muestra el camino principal; las pantallas también consultan las reglas directamente. El dinero se maneja en centavos enteros para evitar errores de redondeo.

| Archivo | Contenido |
| --- | --- |
| `src/store.js` | Recibos, pagos, consumo, presupuesto y división de gastos. No depende de la pantalla |
| `src/avisos.js` | Qué se avisa y cuándo |
| `src/ctx.jsx` | Estado de la app y guardado en el dispositivo |
| `src/main.jsx` | Rutas |
| `src/auth.jsx` | Acceso y registro |
| `src/pages.jsx` | Inicio, recibos, pagos, consumo, agregar y perfil |
| `src/services.jsx` | El apartado de cada servicio |
| `src/extras.jsx` | Propiedades, presupuesto, avisos, dividir, gigas, TV, escáner y apariencia |
| `src/arte.jsx` | Dibujos |
| `src/ui.jsx` | Piezas que se repiten |
| `src/native.js` | Botón Atrás, guardar, compartir y notificaciones |
| `src/styles.css` | Estilos; los colores están en las primeras líneas |
| `db/` | Scripts de la base de datos |

## Base de datos

`db/` tiene los scripts de PostgreSQL para cuando los datos pasen a un servidor. **La app todavía no los usa.**

```mermaid
erDiagram
  usuarios ||--o{ propiedades : tiene
  usuarios ||--o{ metodos_pago : guarda
  usuarios ||--o{ personas : "divide con"
  propiedades ||--o{ servicios : contrata
  tipos_servicio ||--o{ servicios : clasifica
  servicios ||--o{ recibos : genera
  servicios ||--o{ consumo_diario : mide
  recibos ||--|{ recibo_conceptos : desglosa
  recibos ||--o{ divisiones : "se reparte en"
  personas ||--o{ divisiones : aporta
  metodos_pago ||--o{ cobros : paga
  cobros ||--|{ pagos : cubre
  recibos ||--o| pagos : "se paga con"
  usuarios {
    uuid id PK
    text correo UK
    int presupuesto
  }
  servicios {
    uuid id PK
    text tipo FK
    text cuenta
    bool pago_automatico
  }
  recibos {
    uuid id PK
    date vence
    int total "centavos"
    text estado
  }
  metodos_pago {
    uuid id PK
    text ultimos4
    bigint saldo "simulado"
  }
  cobros {
    uuid id PK
    int total "centavos"
    text clave UK "evita cobros dobles"
  }
  pagos {
    text folio PK
    uuid recibo_id UK
  }
```

El diagrama muestra las tablas y columnas principales.

### Cómo sería un pago con servidor

El servidor **todavía no existe**; este es el flujo para el que están hechos los scripts. Cada intento lleva una clave única. Si se pierde la conexión y la app repite el intento, la base devuelve el cobro que ya existía.

```mermaid
sequenceDiagram
  participant A as App
  participant S as Servidor
  participant B as Base de datos
  A->>S: Pagar recibos (clave única)
  S->>B: lumo.pagar(...)
  B->>B: Revisa dueño, estado y saldo
  B->>B: Descuenta y marca los recibos
  B-->>S: Cobro
  S--xA: Se pierde la conexión
  A->>S: Repite con la misma clave
  S->>B: lumo.pagar(...)
  B-->>S: El mismo cobro, sin cobrar otra vez
  S-->>A: Comprobante
```

La instalación, las funciones y los permisos están en [db/README.md](db/README.md).

## Pruebas

```bash
npm test         # reglas de la app
npm run test:db  # scripts de la base, en un PostgreSQL temporal
```

Las pruebas de la base comparan sus montos y recibos con los de `src/store.js`. No hace falta instalar PostgreSQL.

## Qué es simulado y qué falta

| Hoy | Para usarla de verdad |
| --- | --- |
| Pagos y saldos simulados | Conectar un proveedor de pagos; el punto de cambio es `pay()` en `src/store.js` |
| Datos en el dispositivo | Un servidor entre la app y la base de datos |
| Acceso, SMS y Face ID de muestra | Autenticación real |
| Recibos y tarifas de ejemplo | Consultar los recibos con cada compañía |
| Consumo diario, gigas y velocidad inventados | Medidores o datos de cada proveedor |
| El escáner lee códigos reales, pero no siempre sabe cuál es la cuenta | Confirmar con cada compañía en qué parte del código viene |
