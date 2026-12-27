import axios from 'axios';

// Circuit breaker simple en memoria para evitar bloquear la UI con reintentos continuos
let OVERPASS_FAIL_COUNT = 0;
let OVERPASS_LAST_FAIL_TS = 0; // ms epoch
const CIRCUIT_WINDOW_MS = 2 * 60 * 1000; // 2 minutos
const CIRCUIT_THRESHOLD = 2; // a partir de 2 fallos recientes, abrimos el circuito

// Consulta Overpass para amenity=parking dentro de un radio en metros.
// Mejora: validación de parámetros, sintaxis correcta de Overpass QL y manejo de errores detallado.
export async function fetchOverpassParkings(lat, lng, radiusMeters = 3000) {
  // Si el circuito está abierto, salimos rápido para activar el fallback
  const now = Date.now();
  if (OVERPASS_LAST_FAIL_TS && (now - OVERPASS_LAST_FAIL_TS) < CIRCUIT_WINDOW_MS && OVERPASS_FAIL_COUNT >= CIRCUIT_THRESHOLD) {
    console.warn('Overpass circuit open: skipping requests and using fallback');
    throw new Error('OVERPASS_CIRCUIT_OPEN');
  }
  // Validaciones rápidas para evitar queries inválidos (que resultarían en 400).
  if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
    throw new Error('OVERPASS_INVALID_COORDS');
  }
  if (typeof radiusMeters !== 'number' || radiusMeters <= 0) {
    throw new Error('OVERPASS_INVALID_RADIUS');
  }

  // Endpoints de Overpass con failover. Desordenamos para distribuir carga.
  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://overpass.osm.ch/api/interpreter',
  ].sort(() => Math.random() - 0.5);

  // Intentos con reducción de radio para disminuir la carga del servidor.
  const radii = [
    radiusMeters,
    Math.max(700, Math.round(radiusMeters * 0.66)),
    Math.max(500, Math.round(radiusMeters * 0.5)),
  ];

  // Dos fases: primero sólo nodos (más ligero), luego ways
  const phases = ['nodes', 'ways'];

  let lastError;
  let attempts = 0;
  const MAX_ATTEMPTS = 6; // reducir intentos para mejorar reactividad

  for (const url of endpoints) {
    for (const r of radii) {
      for (const phase of phases) {
        if (attempts >= MAX_ATTEMPTS) {
          break;
        }
        attempts++;

        const q = `
          [out:json][timeout:25];
          (
            ${phase === 'nodes'
              ? `node["amenity"="parking"](around:${r},${lat},${lng});`
              : `way["amenity"="parking"](around:${r},${lat},${lng});`}
          );
          out center 100;
        `;
        const formBody = new URLSearchParams({ data: q }).toString();

        try {
          const { data } = await axios.post(url, formBody, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            timeout: 10000, // timeout más corto para reactividad
          });
          const elements = data?.elements || [];
          if (!elements.length) {
            continue; // probar siguiente fase o radio
          }
          return elements
            .filter(e => (e.lat && e.lon) || e.center)
            .map((e, idx) => {
              const center = e.center || { lat: e.lat, lon: e.lon };
              const name = e.tags?.name || 'Parking';
              return {
                id: e.id ? String(e.id) : `OSM-${idx}`,
                type: 'car',
                status: 'unknown',
                lat: center.lat,
                lng: center.lon,
                name,
                address:
                  (e.tags && (e.tags['addr:full'] || e.tags['addr:street'] || e.tags['addr:place'])) ||
                  '',
                source: 'OSM',
              };
            });
        } catch (error) {
          lastError = error;
          const status = error.response?.status;
          const raw = error.response?.data;
          console.warn('Overpass request failed', {
            endpoint: url,
            radius: r,
            phase,
            status,
            message: error.message,
            snippet: typeof raw === 'string' ? raw.slice(0, 200) : JSON.stringify(raw)?.slice(0, 200),
            attempt: attempts,
            maxAttempts: MAX_ATTEMPTS,
          });
          // Backoff entre intentos (incluye timeouts sin status)
          if ([429, 502, 503, 504].includes(status) || !status) {
            await new Promise(res => setTimeout(res, 350));
          }
          // Marcar fallo para el circuito
          OVERPASS_FAIL_COUNT += 1;
          OVERPASS_LAST_FAIL_TS = Date.now();
        }
      }
    }
  }

  const status = lastError?.response?.status;
  throw new Error(`OVERPASS_ERROR:${status || ''}`);
}
