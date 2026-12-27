[← Todos los proyectos](../../README.md)

# 🚗 SmartParking - Aplicación Inteligente de Estacionamiento

## 📱 Prototipo de App Móvil (iOS/Android)

Una aplicación móvil inteligente desarrollada con React Native y Expo que revoluciona la experiencia de estacionamiento mediante tecnología GPS, códigos QR, mapas interactivos y sensores IoT.

---

Nota para GitHub
- Documentación completa: consulta el índice en `docs/README.md`.
- Cómo contribuir: ver `CONTRIBUTING.md`.
- Licencia: ver `LICENSE` (MIT).

## ✨ Características Principales

### 🗺️ Mapa Interactivo del Estacionamiento
- Visualización en tiempo real de espacios disponibles y ocupados
- Diferenciación por tipo de vehículo (autos, motocicletas, personas con discapacidad)
- Sensores IoT que detectan automáticamente espacios libres u ocupados
- Vista 3D del estacionamiento
- Filtros por tipo de espacio

### 📱 Control mediante Código QR
- Escaneo rápido de códigos QR para acceso
- Generación de QR personalizado por reserva
- Validación instantánea de acceso

### 🧭 Sistema GPS y Navegación
- Navegación turn-by-turn hasta el espacio asignado
- Instrucciones visuales en mapa
- Asistente de voz integrado con instrucciones en tiempo real
- Cálculo de distancia y tiempo estimado de llegada

### 📅 Reserva Anticipada
- Sistema de reservas con anticipación
- Selección de fecha, hora y duración
- Diferentes tipos de espacios
- Modo ecológico con descuentos

### 💳 Pagos Digitales
- Múltiples métodos de pago:
  - Tarjetas de crédito/débito
  - PayPal
  - Apple Pay
  - Google Pay
  - OXXO
- Pago seguro con encriptación SSL
- Historial de transacciones

### 🔔 Notificaciones Inteligentes
- Alertas sobre ocupación del estacionamiento
- Recordatorios de reserva
- Notificaciones de seguridad
- Alertas de vehículo (luces encendidas, puertas abiertas)

### 👨‍💼 Panel de Administración
- Monitoreo en tiempo real de todas las zonas
- Estadísticas de ocupación
- Gestión de ingresos
- Alertas y actividad reciente
- KPIs en tiempo real

### 🎯 Funciones Adicionales

#### 🌱 Modo Ecológico
- Asignación de espacios cercanos a la entrada
- Reducción de emisiones
- Descuentos por uso sostenible
- Sugerencias de transporte público

#### 🗣️ Asistente de Voz
- Guía al conductor dentro del estacionamiento
- Instrucciones en español
- Compatibilidad con TalkBack y VoiceOver

#### 🏆 Programa de Fidelidad
- Sistema de puntos por uso
- Niveles: Silver, Gold, Platinum
- Recompensas para usuarios frecuentes
- Historial de uso completo

#### 🔒 Seguridad
- Alertas de seguridad automáticas
- Monitoreo de vehículos
- Sistema de cámaras integrado
- Notificaciones de incidencias

#### ♿ Accesibilidad
- Soporte para lectores de pantalla
- Modo de alto contraste
- Texto ampliable
- Retroalimentación háptica
- Múltiples idiomas (Español, English, Français, Deutsch, Português)

#### 🌐 Integración con Transporte
- Sugerencias de rutas sostenibles
- Conexión con apps de movilidad
- Información de transporte público cercano

---

## 🛠️ Tecnologías Utilizadas

- **React Native** - Framework multiplataforma
- **Expo** - Herramientas de desarrollo
- **React Navigation** - Navegación entre pantallas
- **React Native Maps** - Mapas interactivos
- **Expo Location** - GPS y geolocalización
- **Expo Camera** - Escaneo de códigos QR
- **Expo Speech** - Asistente de voz
- **AsyncStorage** - Almacenamiento local
- **Axios** - Peticiones HTTP

---

## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

1. **Node.js** (versión 18 o superior)
   - Descarga desde: https://nodejs.org/

2. **Git** (opcional, para clonar el repositorio)
   - Descarga desde: https://git-scm.com/

3. **Expo Go** en tu teléfono móvil
   - iOS: https://apps.apple.com/app/expo-go/id982107779
   - Android: https://play.google.com/store/apps/details?id=host.exp.exponent

---

## 🚀 Instalación y Configuración

### Paso 1: Verificar Node.js

Abre PowerShell y verifica la instalación:

```powershell
node --version
npm --version
```

### Paso 2: Instalar Dependencias

Navega a la carpeta del proyecto:

```powershell
cd proyectos/apps/smartparking
```

Instala las dependencias:

```powershell
npm install
```

### Paso 3: Iniciar el Proyecto

Inicia el servidor de desarrollo:

```powershell
npm start
```

O directamente con Expo:

```powershell
npx expo start
```

---

## 📱 Ejecutar en Dispositivo Móvil

### Para iOS (iPhone/iPad):

1. Instala **Expo Go** desde la App Store
2. Abre la app Expo Go
3. Escanea el código QR que aparece en la terminal
4. La app se cargará automáticamente

### Para Android:

1. Instala **Expo Go** desde Google Play Store
2. Abre la app Expo Go
3. Escanea el código QR que aparece en la terminal
4. La app se cargará automáticamente

### Emuladores:

#### iOS Simulator (solo macOS):
```powershell
npm run ios
```

#### Android Emulator:
```powershell
npm run android
```

---

## 📂 Estructura del Proyecto

```
SmartParking/
├── App.js                          # Punto de entrada principal
├── app.json                        # Configuración de Expo
├── package.json                    # Dependencias del proyecto
├── babel.config.js                 # Configuración de Babel
│
└── src/
    └── screens/
        ├── HomeScreen.js           # Pantalla principal
        ├── MapScreen.js            # Mapa interactivo
        ├── ReservationScreen.js    # Sistema de reservas
        ├── QRScannerScreen.js      # Escaneo de QR
        ├── NavigationScreen.js     # Navegación GPS
        ├── PaymentScreen.js        # Pagos digitales
        ├── ProfileScreen.js        # Perfil de usuario
        ├── AdminDashboard.js       # Panel de administración
        ├── LoginScreen.js          # Inicio de sesión
        └── SettingsScreen.js       # Configuración
```

---

## 🎮 Uso de la Aplicación

### 1️⃣ Inicio de Sesión

**Acceso Demo Rápido:**
- **Usuario**: Click en botón "Usuario"
- **Administrador**: Click en botón "Admin"

O ingresa credenciales personalizadas.

### 2️⃣ Pantalla Principal (Home)

- Ver estadísticas en tiempo real
- Acceso rápido a funciones principales
- Activar asistente de voz
- Ver reserva activa

### 3️⃣ Mapa Interactivo

- Filtrar por tipo de vehículo
- Ver espacios disponibles (verde), ocupados (rojo), reservados (naranja)
- Tocar un espacio para reservar
- Vista de secciones delimitadas

### 4️⃣ Hacer una Reserva

1. Seleccionar tipo de vehículo
2. Ingresar placa
3. Elegir fecha y hora
4. Seleccionar duración
5. Activar modo ecológico (10% descuento)
6. Confirmar reserva

### 5️⃣ Escanear Código QR

- Permitir acceso a cámara
- Apuntar al código QR del estacionamiento
- Acceso automático al espacio

### 6️⃣ Navegación GPS

- Seguir instrucciones visuales
- Escuchar asistente de voz
- Ver distancia y tiempo restante
- Llegar al espacio asignado

### 7️⃣ Realizar Pago

- Seleccionar método de pago
- Usar tarjeta guardada o agregar nueva
- Confirmar transacción segura
- Recibir comprobante

### 8️⃣ Panel de Administración

- Monitorear ocupación en tiempo real
- Ver ingresos del día
- Gestionar alertas
- Revisar actividad reciente

---

## 🎨 Características de Accesibilidad

### Para Personas con Discapacidad Visual:
- ✅ Compatible con lectores de pantalla (TalkBack/VoiceOver)
- ✅ Modo de alto contraste
- ✅ Texto ampliable
- ✅ Asistente de voz completo

### Para Personas con Discapacidad Auditiva:
- ✅ Instrucciones visuales claras
- ✅ Retroalimentación háptica
- ✅ Notificaciones visuales

### Para Personas con Movilidad Reducida:
- ✅ Espacios reservados especiales
- ✅ Ubicaciones prioritarias cercanas a la entrada
- ✅ Interfaz simplificada

---

## 🌍 Idiomas Soportados

- 🇪🇸 Español
- 🇺🇸 English
- 🇫🇷 Français
- 🇩🇪 Deutsch
- 🇧🇷 Português

---

## 🔧 Configuración Avanzada

### Permisos Necesarios:

**iOS (Info.plist):**
- NSLocationWhenInUseUsageDescription
- NSLocationAlwaysUsageDescription
- NSCameraUsageDescription
- NSMicrophoneUsageDescription

**Android (AndroidManifest.xml):**
- ACCESS_FINE_LOCATION
- ACCESS_COARSE_LOCATION
- CAMERA
- RECORD_AUDIO

### Variables de Entorno (opcional):

Crea un archivo `.env` en la raíz del proyecto:

```env
API_URL=https://api.smartparking.com
GOOGLE_MAPS_API_KEY=tu_api_key_aqui
STRIPE_PUBLIC_KEY=tu_stripe_key_aqui
```

### Clave de Google Places (fallback de lugares)

Para habilitar el fallback de Google Places cuando Overpass (OSM) falle o no tenga datos, añade tu API Key en la configuración de Expo:

1. Edita `app.json` y agrega el bloque `extra` (o fusiónalo si ya existe):

```json
{
   "expo": {
      "extra": {
         "googlePlacesApiKey": "TU_API_KEY_DE_GOOGLE_AQUI"
      }
   }
}
```

2. Reinicia Expo limpiando la caché para que la configuración se aplique:

```powershell
npx expo start -c
```

Si no configuras la API Key, la app seguirá funcionando usando datos simulados y puntos personalizados cuando Overpass no esté disponible.

---

## 🐛 Solución de Problemas

### Error: "npx no se reconoce"
**Solución:** Instala Node.js desde https://nodejs.org/

### Error de permisos de cámara/ubicación
**Solución:** Ve a Configuración del teléfono > Apps > Expo Go > Permisos

### La app no se actualiza
**Solución:** Presiona `r` en la terminal para recargar, o cierra y vuelve a abrir Expo Go

### Problemas con mapas
**Solución:** Asegúrate de tener conexión a internet y permisos de ubicación activos

---

## 📊 Datos de Ejemplo

El prototipo incluye datos de demostración:
- 150 espacios de estacionamiento
- 3 secciones (A, B, C)
- Actualización en tiempo real simulada cada 5 segundos
- Usuario demo con puntos de fidelidad
- Historial de transacciones

---

## 🔮 Futuras Mejoras

- [ ] Integración con backend real (Node.js/Firebase)
- [ ] Conexión real con sensores IoT
- [ ] Sistema de cámaras de seguridad en vivo
- [ ] Análisis predictivo con IA
- [ ] Reservas compartidas (carpooling)
- [ ] Integración con vehículos eléctricos
- [ ] Estaciones de carga
- [ ] Modo sin conexión

---

## 👥 Equipo de Desarrollo

Desarrollado para el Hackathon 2025

---

## 📄 Licencia

Este proyecto es un prototipo educativo para demostración en hackathon.

---

## 📞 Soporte

Para soporte técnico o preguntas:
- Email: soporte@smartparking.com
- GitHub Issues: [Reportar problema]

---

## 🎉 ¡Gracias por usar SmartParking!

**Estaciona inteligentemente. Vive sosteniblemente.** 🌱🚗

---

## Comandos Rápidos

```powershell
# Instalar dependencias
npm install

# Iniciar desarrollo
npm start

# Limpiar cache
npx expo start -c

# Construir para producción
npx expo build:android
npx expo build:ios
```
