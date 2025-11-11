# 🚀 Guía de Instalación para Windows - SmartParking

## ⚠️ IMPORTANTE: Sigue estos pasos en orden

---

## 📥 Paso 1: Instalar Node.js

### Opción A: Instalación Automática (Recomendada)

1. **Descarga Node.js:**
   - Ve a: https://nodejs.org/
   - Descarga la versión **LTS (Recomendada para la mayoría)**
   - Archivo: `node-vXX.XX.X-x64.msi`

2. **Ejecuta el instalador:**
   - Doble click en el archivo descargado
   - Click en "Next" > "Next" > "Next"
   - ✅ Asegúrate de marcar "Automatically install necessary tools"
   - Click en "Install"
   - Espera a que termine (puede tardar 5-10 minutos)

3. **Verifica la instalación:**
   - Abre **PowerShell** (presiona `Win + X`, luego `A`)
   - Escribe y presiona Enter:
   ```powershell
   node --version
   ```
   - Deberías ver algo como: `v20.10.0`
   
   - Ahora escribe:
   ```powershell
   npm --version
   ```
   - Deberías ver algo como: `10.2.3`

### ⚠️ Si los comandos no funcionan:

**Reinicia tu computadora** y vuelve a intentar.

---

## 📱 Paso 2: Instalar Expo Go en tu teléfono

### Para iPhone:
1. Abre la **App Store**
2. Busca "**Expo Go**"
3. Instala la aplicación
4. Abre la app y crea una cuenta (o salta este paso)

### Para Android:
1. Abre **Google Play Store**
2. Busca "**Expo Go**"
3. Instala la aplicación
4. Abre la app y crea una cuenta (o salta este paso)

---

## 💻 Paso 3: Instalar las Dependencias del Proyecto

1. **Abre PowerShell:**
   - Presiona `Win + X`
   - Selecciona "Windows PowerShell" o "Terminal"

2. **Navega a la carpeta del proyecto:**
   ```powershell
   cd "c:\Users\ikdop\OneDrive\Desktop\Hackaton\SmartParking"
   ```

3. **Instala las dependencias:**
   ```powershell
   npm install
   ```
   
   ⏱️ Este proceso puede tardar **5-15 minutos** dependiendo de tu conexión a internet.
   
   ✅ Verás muchas líneas de texto, es normal.

---

## 🎯 Paso 4: Iniciar la Aplicación

1. **En la misma ventana de PowerShell, ejecuta:**
   ```powershell
   npx expo start
   ```

2. **Espera a que aparezca el código QR** (puede tardar 1-2 minutos la primera vez)

3. **Verás un menú como este:**
   ```
   › Metro waiting on exp://192.168.X.X:8081
   › Scan the QR code above with Expo Go (Android) or the Camera app (iOS)
   
   › Press a │ open Android
   › Press i │ open iOS simulator
   › Press w │ open web
   
   › Press j │ open debugger
   › Press r │ reload app
   › Press m │ toggle menu
   › Press o │ open project code in your editor
   
   › Press ? │ show all commands
   ```

---

## 📱 Paso 5: Abrir la App en tu Teléfono

### Para iPhone (iOS):

1. **Abre la app de Cámara** (la cámara nativa de iOS)
2. **Apunta al código QR** que aparece en PowerShell
3. **Toca la notificación** que aparece arriba
4. La app **Expo Go** se abrirá automáticamente
5. **Espera** 30-60 segundos mientras carga la aplicación

### Para Android:

1. **Abre la app Expo Go**
2. **Toca "Scan QR Code"**
3. **Escanea el código QR** que aparece en PowerShell
4. **Espera** 30-60 segundos mientras carga la aplicación

---

## ✅ ¡Listo! La App Debería Estar Corriendo

Ahora deberías ver la **pantalla de login** de SmartParking.

### Acceso Rápido Demo:
- Toca el botón **"Usuario"** para acceder como usuario normal
- O toca **"Admin"** para ver el panel de administración

---

## 🐛 Solución de Problemas Comunes

### ❌ Error: "npx no se reconoce"
**Causa:** Node.js no está instalado correctamente.

**Solución:**
1. Cierra todas las ventanas de PowerShell
2. Reinstala Node.js (Paso 1)
3. **Reinicia tu computadora**
4. Vuelve a intentar desde el Paso 3

---

### ❌ Error: "Cannot find module"
**Causa:** Las dependencias no se instalaron correctamente.

**Solución:**
```powershell
# Borra la carpeta node_modules
Remove-Item -Recurse -Force node_modules

# Vuelve a instalar
npm install
```

---

### ❌ El código QR no aparece
**Causa:** El puerto está ocupado o hay un firewall bloqueando.

**Solución 1 - Limpiar caché:**
```powershell
npx expo start -c
```

**Solución 2 - Permitir en Firewall:**
1. Busca "Firewall" en el menú de Windows
2. Click en "Permitir una aplicación a través del Firewall"
3. Busca "Node.js"
4. Asegúrate de que esté marcado en "Privado" y "Público"

---

### ❌ La app no carga en el teléfono
**Causa:** El teléfono y la PC no están en la misma red WiFi.

**Solución:**
1. **Conecta ambos dispositivos a la misma red WiFi**
2. Asegúrate de que no estés usando VPN
3. Si usas WiFi de empresa/escuela, puede estar bloqueado
4. Intenta usar modo "Tunnel":
   ```powershell
   npx expo start --tunnel
   ```

---

### ❌ Error de permisos en Windows
**Causa:** Windows bloqueó la ejecución de scripts.

**Solución:**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

---

### ❌ Error: "ENOSPC" o "EMFILE"
**Causa:** Demasiados archivos monitoreados.

**Solución:**
```powershell
npm install -g npm@latest
npx expo start --max-workers 1
```

---

## 🔄 Comandos Útiles

### Reiniciar el servidor:
```powershell
# Presiona Ctrl+C para detener
# Luego ejecuta de nuevo:
npx expo start
```

### Limpiar caché y reiniciar:
```powershell
npx expo start -c
```

### Ver en modo desarrollo web (navegador):
```powershell
npx expo start --web
```
(Luego presiona `w` en el menú)

---

## 📞 ¿Necesitas Ayuda?

### Recursos Adicionales:
- Documentación de Expo: https://docs.expo.dev/
- Documentación de React Native: https://reactnative.dev/
- Foro de Expo: https://forums.expo.dev/

### Información del Sistema:
```powershell
# Ver versión de Node.js
node --version

# Ver versión de npm
npm --version

# Ver información de Expo
npx expo --version

# Ver configuración de Expo
npx expo config
```

---

## 🎉 Próximos Pasos

Una vez que la app esté funcionando:

1. ✅ Explora todas las pantallas
2. ✅ Prueba el escáner QR
3. ✅ Activa el asistente de voz
4. ✅ Prueba el modo ecológico
5. ✅ Accede al panel de administración
6. ✅ Cambia la configuración de accesibilidad

---

## 💡 Consejos Pro

### Desarrollo más rápido:
- Mantén PowerShell abierto todo el tiempo
- Presiona `r` para recargar la app
- Presiona `m` para ver el menú completo
- Usa `Ctrl + C` para detener el servidor

### Para trabajar sin conexión:
Algunos cambios no requieren internet una vez cargada la app inicialmente.

### Guardar cambios automáticamente:
Los cambios en el código se aplican automáticamente (Hot Reload).

---

## ⚙️ Configuración Opcional

### Instalar Git (para control de versiones):
1. Descarga: https://git-scm.com/download/win
2. Instala con opciones predeterminadas
3. Reinicia PowerShell

### Instalar un editor de código:
- **Visual Studio Code** (Recomendado): https://code.visualstudio.com/
- Abre el proyecto: `code .`

---

¡Buena suerte con tu proyecto de SmartParking! 🚗💚
