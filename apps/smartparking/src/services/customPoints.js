// Puntos personalizados definidos manualmente por el equipo.
// Útiles para anclar ubicaciones específicas que no provienen de OSM/Google.

// Contrato mínimo esperado por el mapa:
// { id: string, type: 'car'|'motorcycle'|'disabled', status: 'available'|'occupied'|'reserved'|'unknown',
//   lat: number, lng: number, name?: string, address?: string, source?: string }

export const customPoints = [
  {
    id: 'A-42',
    type: 'car',
    status: 'available',
    // Centro aproximado de Cuautla, Morelos (zona centro / zócalo)
    lat: 18.8103,
    lng: -98.9535,
    name: 'Punto A-42',
    address: 'Cuautla, Morelos, México',
    source: 'CUSTOM',
  },
];

export default customPoints;
