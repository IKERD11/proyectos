# 📋 Especificaciones Técnicas - SmartParking

## 🏗️ Arquitectura de la Aplicación

### Patrón de Diseño
- **Arquitectura:** Basada en componentes (React Native)
- **Navegación:** Stack + Tab Navigation
- **Estado:** Context API + AsyncStorage
- **UI/UX:** Material Design + iOS Human Interface Guidelines

---

## 📱 Pantallas y Funcionalidades

### 1. LoginScreen.js
**Funcionalidad:**
- Autenticación de usuarios
- Login con email/password
- Integración con redes sociales (Google, Apple, Facebook)
- Acceso demo rápido (Usuario/Admin)
- Validación de campos

**Características:**
- ✅ Gestión de sesión con AsyncStorage
- ✅ Validación de formularios
- ✅ Indicador de carga
- ✅ Recuperación de contraseña
- ✅ Diseño responsive

---

### 2. HomeScreen.js
**Funcionalidad:**
- Dashboard principal del usuario
- Estadísticas en tiempo real
- Acciones rápidas
- Vista de reserva activa
- Integración con asistente de voz

**Características:**
- ✅ KPIs en tiempo real (disponibles, ocupados, total)
- ✅ Desglose por tipo de vehículo
- ✅ Modo ecológico activo
- ✅ Alertas de seguridad
- ✅ Navegación rápida a funciones
- ✅ Text-to-Speech con Expo Speech

**Datos mostrados:**
- Total de espacios: 150
- Disponibles en tiempo real
- División por tipo: Autos, Motos, Discapacidad
- Reserva activa con número de espacio

---

### 3. MapScreen.js
**Funcionalidad:**
- Mapa interactivo del estacionamiento
- Visualización de espacios en tiempo real
- Filtros por tipo de vehículo
- Secciones delimitadas
- Selección de espacios

**Características:**
- ✅ React Native Maps con Google Maps
- ✅ Marcadores personalizados por estado:
  - 🟢 Verde: Disponible
  - 🔴 Rojo: Ocupado
  - 🟠 Naranja: Reservado
- ✅ Sensores IoT simulados (actualización cada 5 seg)
- ✅ Polígonos para delimitar secciones
- ✅ Filtros: Todos, Autos, Motos, Discapacidad
- ✅ Vista 3D (botón FAB)
- ✅ Ubicación del usuario en tiempo real

**Estructura de datos:**
```javascript
{
  id: 'A-1',
  type: 'car' | 'motorcycle' | 'disabled',
  status: 'available' | 'occupied' | 'reserved',
  lat: 19.4328,
  lng: -99.1332,
  section: 'A',
  number: 1
}
```

---

### 4. ReservationScreen.js
**Funcionalidad:**
- Sistema de reservas anticipadas
- Selección de tipo de vehículo
- Configuración de fecha y hora
- Cálculo de precio dinámico
- Modo ecológico con descuentos

**Características:**
- ✅ 3 tipos de vehículos (auto, moto, discapacidad)
- ✅ DateTimePicker para fecha/hora
- ✅ Duración: 1, 2, 3, 4, 6, 8 horas
- ✅ Validación de placa vehicular
- ✅ Descuento 10% por modo ecológico
- ✅ Precio base: $25 MXN/hora
- ✅ Resumen de precio en tiempo real

**Flujo:**
1. Seleccionar tipo de vehículo
2. Ingresar placa
3. Elegir fecha y hora
4. Seleccionar duración
5. Activar modo eco (opcional)
6. Confirmar reserva
7. Proceder a pago

---

### 5. QRScannerScreen.js
**Funcionalidad:**
- Escaneo de códigos QR
- Validación de acceso
- Control de linterna
- Navegación automática

**Características:**
- ✅ Expo Camera + BarCodeScanner
- ✅ Detección de QR en tiempo real
- ✅ Marco de escaneo animado
- ✅ Linterna toggle
- ✅ Validación de formato: "PARK-{espacio}-{año}"
- ✅ Navegación automática al espacio
- ✅ Manejo de permisos de cámara

**Formato QR soportado:**
```
PARK-A42-2025
PARK-B15-2025
PARK-C08-2025
```

---

### 6. NavigationScreen.js
**Funcionalidad:**
- Navegación GPS turn-by-turn
- Asistente de voz
- Ruta optimizada
- Tracking en tiempo real

**Características:**
- ✅ Integración con Expo Location
- ✅ Polyline para mostrar ruta
- ✅ Marcador de destino
- ✅ Cálculo de distancia (Haversine)
- ✅ ETA (tiempo estimado de llegada)
- ✅ Instrucciones por voz (Expo Speech)
- ✅ Toggle de voz
- ✅ Actualización cada segundo
- ✅ Alerta al llegar (<50 metros)

**Información mostrada:**
- Destino (número de espacio)
- Distancia en metros
- ETA en minutos
- Instrucciones de navegación

---

### 7. PaymentScreen.js
**Funcionalidad:**
- Procesamiento de pagos
- Múltiples métodos de pago
- Gestión de tarjetas guardadas
- Seguridad SSL

**Características:**
- ✅ 5 métodos de pago:
  - Tarjeta crédito/débito
  - PayPal
  - Apple Pay
  - Google Pay
  - OXXO
- ✅ Tarjetas guardadas (mock)
- ✅ Formulario de nueva tarjeta
- ✅ Validación de campos
- ✅ Resumen de reserva
- ✅ Cálculo de total
- ✅ Indicadores de seguridad

**Validaciones:**
- Número de tarjeta (16-19 dígitos)
- Fecha de expiración (MM/YY)
- CVV (3-4 dígitos)
- Nombre del titular

---

### 8. ProfileScreen.js
**Funcionalidad:**
- Perfil de usuario
- Gestión de vehículos
- Programa de fidelidad
- Preferencias
- Configuración

**Características:**
- ✅ Información del usuario
- ✅ Badge de nivel (Silver, Gold, Platinum)
- ✅ Sistema de puntos: 1250 pts
- ✅ Barra de progreso a siguiente nivel
- ✅ Gestión de múltiples vehículos
- ✅ Vehículo principal marcado
- ✅ 3 preferencias principales:
  - Notificaciones
  - Modo Ecológico
  - Asistente de Voz
- ✅ Menú de opciones:
  - Historial de uso
  - Métodos de pago
  - Programa de fidelidad
  - Alertas de seguridad
  - Idioma
  - Accesibilidad
  - Ayuda y soporte
- ✅ Cerrar sesión

---

### 9. AdminDashboard.js
**Funcionalidad:**
- Panel de administración
- Monitoreo en tiempo real
- KPIs y métricas
- Gestión de alertas

**Características:**
- ✅ 3 KPIs principales:
  - Espacios disponibles
  - Espacios ocupados
  - Reservas del día
- ✅ Gráfico circular de ocupación
- ✅ Ingresos del día: $12,450.50 MXN
- ✅ Estado por sección (A, B, C, D)
- ✅ Barras de progreso por sección
- ✅ Sistema de alertas:
  - ⚠️ Warning (sección llena)
  - ℹ️ Info (nuevo usuario)
  - 🛡️ Security (alerta de seguridad)
- ✅ Actividad reciente:
  - Check-in
  - Check-out
  - Reservas
- ✅ Actualización automática cada 5 seg
- ✅ Botones de acción:
  - Reportes
  - Configuración
  - Exportar datos

---

### 10. SettingsScreen.js
**Funcionalidad:**
- Configuración de accesibilidad
- Idiomas
- Preferencias de app
- Privacidad

**Características:**

**Accesibilidad:**
- ✅ Alto contraste
- ✅ Texto grande
- ✅ Lector de pantalla
- ✅ Slider de tamaño de texto (12-24pt)

**Asistencia:**
- ✅ Asistente de voz
- ✅ Retroalimentación háptica

**Idiomas:**
- 🇪🇸 Español
- 🇺🇸 English
- 🇫🇷 Français
- 🇩🇪 Deutsch
- 🇧🇷 Português

**Apariencia:**
- ✅ Modo nocturno automático

**Privacidad:**
- ✅ Notificaciones
- ✅ Ubicación siempre
- ✅ Ahorro de datos
- ✅ Política de privacidad
- ✅ Términos de servicio

**Información:**
- Versión: 1.0.0
- Build: 2025.11.10
- Centro de ayuda
- Contactar soporte
- Calificar app

---

## 🔌 Integraciones y APIs

### Expo Modules Utilizados:

```javascript
// Ubicación y Mapas
import * as Location from 'expo-location';
import MapView, { Marker, Polyline, Polygon } from 'react-native-maps';

// Cámara y QR
import { Camera } from 'expo-camera';
import { BarCodeScanner } from 'expo-barcode-scanner';

// Asistente de Voz
import * as Speech from 'expo-speech';

// Notificaciones
import * as Notifications from 'expo-notifications';

// Almacenamiento
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

// Estado
import { StatusBar } from 'expo-status-bar';
```

---

## 📊 Estructura de Datos

### Usuario:
```javascript
{
  id: "user123",
  name: "Usuario Demo",
  email: "usuario@smartparking.com",
  phone: "+52 555 123 4567",
  points: 1250,
  level: "Gold",
  vehicles: [
    {
      id: 1,
      plate: "ABC-123",
      type: "Automóvil",
      color: "Azul",
      default: true
    }
  ]
}
```

### Reserva:
```javascript
{
  id: "res456",
  userId: "user123",
  spaceNumber: "A-42",
  type: "car",
  date: "2025-11-10",
  time: "10:00",
  duration: 2,
  plate: "ABC-123",
  ecoMode: true,
  price: 45.00,
  status: "active"
}
```

### Espacio:
```javascript
{
  id: "A-1",
  type: "car",
  status: "available",
  lat: 19.4328,
  lng: -99.1332,
  section: "A",
  number: 1,
  lastUpdate: "2025-11-10T10:30:00Z"
}
```

---

## 🎨 Paleta de Colores

```javascript
const colors = {
  primary: '#4CAF50',        // Verde principal
  primaryDark: '#2E7D32',    // Verde oscuro
  primaryLight: '#E8F5E9',   // Verde claro
  
  secondary: '#2196F3',      // Azul
  warning: '#FF9800',        // Naranja
  danger: '#F44336',         // Rojo
  success: '#4CAF50',        // Verde
  
  text: '#333333',           // Texto oscuro
  textLight: '#666666',      // Texto gris
  textMuted: '#999999',      // Texto claro
  
  background: '#FFFFFF',     // Fondo blanco
  backgroundGray: '#F5F5F5', // Fondo gris
  
  border: '#E0E0E0',         // Bordes
  divider: '#F0F0F0',        // Divisores
}
```

---

## 📐 Diseño Responsive

### Breakpoints:
- **Móvil:** < 768px (diseño principal)
- **Tablet:** 768px - 1024px
- **Desktop:** > 1024px

### Componentes adaptativos:
- Grid responsive en acciones rápidas
- Slider horizontal en filtros
- Diseño flexible en formularios

---

## 🔒 Seguridad

### Almacenamiento Seguro:
- Tokens en SecureStore
- Datos sensibles encriptados
- Sesión persistente

### Validaciones:
- ✅ Email format
- ✅ Phone number format
- ✅ Plate format (ABC-123)
- ✅ Card number (Luhn algorithm)
- ✅ CVV length
- ✅ Expiry date validation

### Permisos:
- ✅ Location (foreground + background)
- ✅ Camera
- ✅ Microphone (voz)
- ✅ Notifications

---

## 📈 Métricas y Analytics

### KPIs Monitoreados:
1. Ocupación en tiempo real
2. Ingresos por día/mes/año
3. Reservas completadas
4. Usuarios activos
5. Tiempo promedio de estancia
6. Tasa de conversión (visita → reserva)
7. NPS (Net Promoter Score)

### Eventos Trackeados:
- Login/Logout
- Reserva creada
- Pago completado
- QR escaneado
- Navegación iniciada
- Espacio ocupado/liberado

---

## 🧪 Testing

### Tipos de tests recomendados:
```javascript
// Unit Tests
- Validación de formularios
- Cálculo de precios
- Formateo de datos

// Integration Tests
- Flujo de reserva completo
- Sistema de navegación
- Proceso de pago

// E2E Tests
- Login → Reserva → Pago → Navegación
- Escaneo QR → Acceso
- Panel Admin → Exportar datos
```

---

## 🚀 Optimizaciones

### Performance:
- ✅ Lazy loading de componentes
- ✅ Memoización con React.memo
- ✅ Virtual list para listas largas
- ✅ Imágenes optimizadas
- ✅ Caché de datos

### Bundle Size:
- Core: ~15 MB
- Assets: ~5 MB
- Total: ~20 MB

---

## 🔮 Roadmap de Desarrollo

### Fase 1: MVP (Actual) ✅
- Login y autenticación
- Mapa básico
- Reservas simples
- Pago mock
- Navegación GPS

### Fase 2: Backend Real
- [ ] API REST con Node.js/Express
- [ ] Base de datos (PostgreSQL/MongoDB)
- [ ] Autenticación JWT
- [ ] WebSockets para tiempo real
- [ ] Integración Stripe/PayPal

### Fase 3: IoT Real
- [ ] Sensores físicos
- [ ] MQTT protocol
- [ ] Cámaras de seguridad
- [ ] Sistema de barreras

### Fase 4: AI/ML
- [ ] Predicción de ocupación
- [ ] Recomendaciones personalizadas
- [ ] Detección de anomalías
- [ ] Análisis de patrones

---

## 📞 Endpoints API (Futuro)

```javascript
// Autenticación
POST /api/auth/login
POST /api/auth/register
POST /api/auth/logout

// Espacios
GET /api/spaces
GET /api/spaces/:id
GET /api/spaces/available

// Reservas
GET /api/reservations
POST /api/reservations
PUT /api/reservations/:id
DELETE /api/reservations/:id

// Pagos
POST /api/payments
GET /api/payments/history

// Usuario
GET /api/user/profile
PUT /api/user/profile
GET /api/user/points

// Admin
GET /api/admin/stats
GET /api/admin/activity
POST /api/admin/export
```

---

## 🛠️ Comandos de Desarrollo

```powershell
# Desarrollo
npm start                    # Iniciar servidor
npm run android              # Abrir en Android
npm run ios                  # Abrir en iOS (macOS)
npm run web                  # Abrir en navegador

# Build
npx expo build:android       # Build para Android
npx expo build:ios           # Build para iOS

# Testing
npm test                     # Ejecutar tests
npm run test:watch           # Tests en modo watch

# Linting
npm run lint                 # Verificar código
npm run lint:fix             # Corregir automáticamente

# Otros
npx expo start -c            # Limpiar caché
npx expo install             # Actualizar dependencias
npx expo doctor              # Diagnosticar problemas
```

---

## 📦 Dependencias Principales

```json
{
  "expo": "~51.0.0",
  "react": "18.2.0",
  "react-native": "0.74.5",
  "react-native-maps": "1.14.0",
  "@react-navigation/native": "^6.1.9",
  "@react-navigation/stack": "^6.3.20",
  "@react-navigation/bottom-tabs": "^6.5.11"
}
```

Total de dependencias: **~80 paquetes**

---

¡Documentación técnica completa de SmartParking! 🚗💚
