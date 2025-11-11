import axios from 'axios';

// Cache simple en memoria para evitar llamadas repetidas para la misma pareja origen-destino.
const routeCache = new Map(); // key: "lat1,lng1|lat2,lng2" value: route object

// Genera una clave única para cache.
const makeKey = (o, d) => `${o.latitude.toFixed(5)},${o.longitude.toFixed(5)}|${d.latitude.toFixed(5)},${d.longitude.toFixed(5)}`;

// Traducir un paso de OSRM a una instrucción legible en español.
function buildInstruction(step) {
  if (!step || !step.maneuver) return 'Continúa';
  const { type, modifier } = step.maneuver;
  const road = step.name ? ` hacia ${step.name}` : '';
  const turnDirMap = {
    left: 'a la izquierda',
    right: 'a la derecha',
    straight: 'recto',
    slight_left: 'ligeramente a la izquierda',
    slight_right: 'ligeramente a la derecha',
    sharp_left: 'giro pronunciado a la izquierda',
    sharp_right: 'giro pronunciado a la derecha',
    uturn: 'haz un retorno',
  };
  switch (type) {
    case 'depart':
      return 'Inicia la ruta';
    case 'arrive':
      return 'Has llegado a tu destino';
    case 'turn':
      return `Gira ${turnDirMap[modifier] || ''}${road}`.trim();
    case 'continue':
      return `Continúa${road}`.trim();
    case 'roundabout':
    case 'rotary':
      // OSRM provee "exit" en maneuver, pero aquí simplificamos
      return 'Entra a la rotonda y toma la salida indicada';
    case 'fork':
      return `Mantente ${modifier && modifier.includes('left') ? 'a la izquierda' : modifier && modifier.includes('right') ? 'a la derecha' : 'en la vía principal'}`;
    case 'merge':
      return 'Incorpórate a la vía principal';
    case 'on ramp':
    case 'off ramp':
      return 'Usa la rampa';
    default:
      return 'Continúa';
  }
}

// Obtiene una ruta entre origen y destino usando OSRM (modo conducción).
// Devuelve: { distanceMeters, durationSeconds, coordinates: [{latitude, longitude}], steps: [{distance, duration, instruction}] }
export async function getRouteWithOSRM(origin, destination) {
  if (!origin || !destination) throw new Error('ROUTE_INVALID_COORDS');
  const key = makeKey(origin, destination);
  if (routeCache.has(key)) return routeCache.get(key);

  const baseUrl = 'https://router.project-osrm.org/route/v1/driving';
  const url = `${baseUrl}/${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}`;
  const params = {
    overview: 'full',
    geometries: 'geojson',
    steps: 'true',
  };

  try {
    const { data } = await axios.get(url, { params, timeout: 15000 });
    if (data.code !== 'Ok' || !data.routes || !data.routes.length) {
      throw new Error(`ROUTE_API_ERROR:${data.code}`);
    }
    const route = data.routes[0];
    const leg = route.legs[0];
    const coords = route.geometry.coordinates.map(([lng, lat]) => ({ latitude: lat, longitude: lng }));
    const steps = (leg.steps || []).map(st => ({
      distance: st.distance,
      duration: st.duration,
      instruction: buildInstruction(st),
      location: { latitude: st.maneuver?.location?.[1], longitude: st.maneuver?.location?.[0] },
    }));

    // Precalcular distancia acumulada por coordenada para rápida determinación de progreso.
    let cumulative = 0;
    const cumulativeByIndex = [0];
    for (let i = 1; i < coords.length; i++) {
      cumulative += haversine(coords[i - 1], coords[i]);
      cumulativeByIndex.push(cumulative);
    }

    const result = {
      distanceMeters: route.distance,
      durationSeconds: route.duration,
      coordinates: coords,
      steps,
      cumulativeByIndex, // en km
    };
    routeCache.set(key, result);
    return result;
  } catch (error) {
    const status = error.response?.status;
    console.warn('Fallo obteniendo ruta OSRM', { status, message: error.message });
    throw new Error(`ROUTE_FETCH_ERROR:${status || ''}`);
  }
}

// Distancia Haversine en km para cálculo acumulado interno.
function haversine(a, b) {
  const R = 6371;
  const dLat = (b.latitude - a.latitude) * Math.PI / 180;
  const dLon = (b.longitude - a.longitude) * Math.PI / 180;
  const lat1 = a.latitude * Math.PI / 180;
  const lat2 = b.latitude * Math.PI / 180;
  const h = Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1-h));
  return R * c; // km
}

export default { getRouteWithOSRM };
