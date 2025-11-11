# Guía de Contribución a SmartParking

¡Gracias por tu interés en contribuir! Este documento describe el flujo básico para proponer cambios.

## Requisitos Previos
- Node.js >= 18
- npm instalado
- Expo CLI (opcional): `npm install -g expo-cli`

## Instalación
```bash
npm install
npm start
```

## Estructura Clave
```
src/
  screens/        # Pantallas principales
  services/       # Integraciones externas (Overpass, Google Places, rutas)
assets/           # Recursos estáticos
```

## Estándar de Commits
Usa mensajes descriptivos en español o inglés:
```
feat: agregar navegación fallback
fix: corregir cálculo de distancia HAVERSINE
docs: actualizar índice de documentación
refactor: extraer lógica de rutas
chore: actualización menor de dependencias
```

## Flujo de Trabajo
1. Crea una rama descriptiva: `git checkout -b feat/rutas-osrm`
2. Realiza cambios y prueba localmente.
3. Ejecuta linters/tests si se agregan en el futuro.
4. Haz commit: `git commit -m "feat: soporte OSRM para rutas"`
5. Empuja la rama: `git push origin feat/rutas-osrm`
6. Abre un Pull Request explicando el cambio y prueba manual.

## Estilo de Código
- JavaScript con ES2017+.
- Preferir funciones puras para utilidades.
- Manejo de errores con mensajes claros y códigos (ej: `OVERPASS_ERROR`).

## Issues
Incluye al crear un issue:
- Descripción clara
- Pasos para reproducir
- Comportamiento esperado vs actual
- Logs relevantes

## Seguridad
No subas llaves privadas ni archivos `.env`. Usa `app.json` para configuración pública mínima.

## Licencia
Al contribuir aceptas que tu código se licencia bajo MIT (ver LICENSE).

Gracias por hacer SmartParking mejor 🚗