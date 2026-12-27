import axios from 'axios';
import Constants from 'expo-constants';

const API_URL = 'https://maps.googleapis.com/maps/api/place/nearbysearch/json';

export async function fetchNearbyParkings(lat, lng, radiusMeters = 3000) {
  const key = Constants?.expoConfig?.extra?.googlePlacesApiKey || Constants?.manifest?.extra?.googlePlacesApiKey;
  if (!key) {
    throw new Error('GOOGLE_PLACES_API_KEY_MISSING');
  }

  const params = {
    key,
    location: `${lat},${lng}`,
    radius: radiusMeters,
    type: 'parking',
    // rankby: 'prominence' // no permitido con radius; si se usa rankby=distance, no se puede usar radius
  };

  const { data } = await axios.get(API_URL, { params });

  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    const message = data.error_message || data.status;
    throw new Error(`GOOGLE_PLACES_ERROR: ${message}`);
  }

  const results = data.results || [];
  // Normalización a nuestro esquema mínimo
  return results.map((p, idx) => {
    const latlng = p.geometry?.location || {};
    return {
      id: p.place_id || `P-${idx}`,
      type: 'car',
      status: 'unknown',
      lat: latlng.lat,
      lng: latlng.lng,
      name: p.name,
      address: p.vicinity || p.formatted_address,
      rating: p.rating,
      userRatingsTotal: p.user_ratings_total,
      openNow: p.opening_hours?.open_now,
      placeId: p.place_id,
    };
  });
}
