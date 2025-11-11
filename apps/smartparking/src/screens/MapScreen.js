import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import MapView, { Marker, Polygon, PROVIDER_GOOGLE, Callout } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { fetchOverpassParkings } from '../services/overpass';
import { fetchNearbyParkings } from '../services/googlePlaces';
import { getRouteWithOSRM } from '../services/routes';
import customPoints from '../services/customPoints';

export default function MapScreen({ navigation }) {
  const [region, setRegion] = useState({
    latitude: 19.4326, // Fallback: Ciudad de México
    longitude: -99.1332,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });
  const [userLocation, setUserLocation] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchRadiusKm, setSearchRadiusKm] = useState(3); // Radio por defecto
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Simulación: generador de espacios alrededor de un centro dado
  const generateSimulatedSpaces = (centerLat, centerLng, count = 24) => {
    const types = ['car', 'motorcycle', 'disabled'];
    const statuses = ['available', 'occupied', 'reserved'];
    const spaces = [];
    for (let i = 0; i < count; i++) {
      const type = types[i % types.length];
      const status = statuses[i % statuses.length];
      // Offsets pequeños (~50-300m)
      const latOffset = (Math.random() - 0.5) * 0.004; // aprox +/- 400m
      const lngOffset = (Math.random() - 0.5) * 0.004;
      spaces.push({
        id: `${type.toUpperCase().charAt(0)}-${i + 1}`,
        type,
        status,
        lat: centerLat + latOffset,
        lng: centerLng + lngOffset,
        section: String.fromCharCode(65 + (i % 3)),
        number: (i % 10) + 1,
      });
    }
    return spaces;
  };

  // Estado inicial: generar cerca del fallback mientras llega la ubicación real
  const [parkingSpaces, setParkingSpaces] = useState(() => [
    ...customPoints,
    ...generateSimulatedSpaces(19.4326, -99.1332),
  ]);

  useEffect(() => {
    requestLocationPermission();
    // Simular actualizaciones de sensores IoT cada 5 segundos
    const interval = setInterval(() => {
      simulateSensorUpdate();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Al obtener la ubicación del usuario, centrar mapa y solicitar estacionamientos reales
  useEffect(() => {
    if (userLocation?.latitude && userLocation?.longitude) {
      setRegion((prev) => ({
        ...prev,
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
      }));
      loadNearby(userLocation.latitude, userLocation.longitude, searchRadiusKm * 1000);
    }
  }, [userLocation]);

  // Re-consultar al cambiar el radio
  useEffect(() => {
    if (userLocation?.latitude && userLocation?.longitude) {
      loadNearby(userLocation.latitude, userLocation.longitude, searchRadiusKm * 1000);
    }
  }, [searchRadiusKm]);

  const loadNearby = async (lat, lng, radiusMeters) => {
    setLoading(true);
    setErrorMsg('');
    try {
      // Intentar Overpass (OSM)
      const osm = await fetchOverpassParkings(lat, lng, radiusMeters);
      if (osm && osm.length > 0) {
        // Mezclar puntos personalizados con OSM evitando duplicados por id
        const merged = [...customPoints, ...osm];
        const uniqueById = Object.values(
          merged.reduce((acc, item) => {
            acc[item.id] = acc[item.id] || item;
            return acc;
          }, {})
        );
        setParkingSpaces(uniqueById);
        // Mensaje limpio si veníamos de un error anterior
        setErrorMsg('');
      } else {
        // Intentar Google Places antes de simular
        try {
          const google = await fetchNearbyParkings(lat, lng, radiusMeters);
          if (google && google.length > 0) {
            const merged = [...customPoints, ...google];
            const uniqueById = Object.values(
              merged.reduce((acc, item) => {
                acc[item.id] = acc[item.id] || item;
                return acc;
              }, {})
            );
            setParkingSpaces(uniqueById);
            setErrorMsg('OSM sin resultados. Mostrando lugares cercanos (Google Places).');
          } else {
            // Fallback final a simulación
            const simulated = generateSimulatedSpaces(lat, lng);
            const merged = [...customPoints, ...simulated];
            const uniqueById = Object.values(
              merged.reduce((acc, item) => {
                acc[item.id] = acc[item.id] || item;
                return acc;
              }, {})
            );
            setParkingSpaces(uniqueById);
            setErrorMsg('No hay datos en OSM ni Google Places. Mostrando espacios simulados.');
          }
        } catch (gErr) {
          // Fallback a simulación si Google falla (ej: falta API key)
          const simulated = generateSimulatedSpaces(lat, lng);
          const merged = [...customPoints, ...simulated];
          const uniqueById = Object.values(
            merged.reduce((acc, item) => {
              acc[item.id] = acc[item.id] || item;
              return acc;
            }, {})
          );
          setParkingSpaces(uniqueById);
          setErrorMsg('OSM falló y Google Places no respondió. Mostrando espacios simulados.');
        }
      }
    } catch (err) {
      // Fallback a simulación + puntos personalizados para no dejar la vista vacía
      const simulated = generateSimulatedSpaces(lat, lng);
      const merged = [...customPoints, ...simulated];
      const uniqueById = Object.values(
        merged.reduce((acc, item) => {
          acc[item.id] = acc[item.id] || item;
          return acc;
        }, {})
      );
      setParkingSpaces(uniqueById);
      const msg = err?.message || String(err);
      // Intentar Google Places como fallback primario tras error grave de OSM
      try {
        const google = await fetchNearbyParkings(lat, lng, radiusMeters);
        if (google && google.length > 0) {
          const gMerged = [...customPoints, ...google];
          const uniqueById = Object.values(
            gMerged.reduce((acc, item) => {
              acc[item.id] = acc[item.id] || item;
              return acc;
            }, {})
          );
          setParkingSpaces(uniqueById);
          setErrorMsg('OSM falló (' + msg + '). Mostrando resultados de Google Places.');
          return;
        }
      } catch (gFail) {
        // Ignorar, ya quedan simulados cargados
      }
      setErrorMsg('Overpass/OSM no disponible (' + msg + '). Usando fallback: Google Places o simulación.');
    } finally {
      setLoading(false);
    }
  };

  const requestLocationPermission = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        let location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      } else {
        console.warn('Permiso de ubicación denegado. Usando ubicación por defecto (CDMX).');
      }
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const simulateSensorUpdate = () => {
    // Simulación de cambio de estado de sensores
    setParkingSpaces(prevSpaces => {
      const newSpaces = [...prevSpaces];
      const randomIndex = Math.floor(Math.random() * newSpaces.length);
      const statuses = ['available', 'occupied', 'reserved'];
      newSpaces[randomIndex].status = statuses[Math.floor(Math.random() * statuses.length)];
      return newSpaces;
    });
  };

  const getMarkerColor = (status) => {
    switch (status) {
      case 'available':
        return '#4CAF50'; // Verde
      case 'occupied':
        return '#F44336'; // Rojo
      case 'reserved':
        return '#FF9800'; // Naranja
      default:
        return '#999999';
    }
  };

  const getMarkerIcon = (type) => {
    switch (type) {
      case 'car':
        return 'car';
      case 'motorcycle':
        return 'bicycle';
      case 'disabled':
        return 'accessibility';
      default:
        return 'location';
    }
  };

  const handleMarkerPress = async (space) => {
    const center = userLocation || { latitude: region.latitude, longitude: region.longitude };
    const straightKm = distanceKm(center.latitude, center.longitude, space.lat, space.lng);
    let routeMeters = null;
    try {
      const route = await getRouteWithOSRM(
        { latitude: center.latitude, longitude: center.longitude },
        { latitude: space.lat, longitude: space.lng }
      );
      routeMeters = route.distanceMeters;
    } catch (e) {
      // Ignore, fallback to straight line
    }
    const title = space.name ? space.name : `Espacio ${space.id}`;
    const details = [
      space.name ? '' : `Tipo: ${getSpaceType(space.type)}`,
      space.address ? `Dirección: ${space.address}` : '',
      routeMeters != null
        ? `Distancia (ruta): ${(routeMeters/1000).toFixed(2)} km`
        : `Distancia (línea recta): ${straightKm.toFixed(2)} km`,
    ].filter(Boolean).join('\n');

    const buttons = [];
    if (!space.name) {
      // Flujo de reserva sólo para espacios simulados
      if (space.status === 'available') {
        buttons.push({ text: 'Reservar', onPress: () => navigation.navigate('Reservar', { space }) });
      }
    }
    buttons.push({ text: 'Cerrar', style: 'cancel' });

    Alert.alert(title, details || 'Detalle no disponible', buttons);
  };

  const getSpaceType = (type) => {
    switch (type) {
      case 'car': return 'Automóvil';
      case 'motorcycle': return 'Motocicleta';
      case 'disabled': return 'Persona con Discapacidad';
      default: return type;
    }
  };

  // Distancia Haversine en km
  const distanceKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radio de la Tierra en km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const filteredSpaces = useMemo(() => {
    const center = userLocation || { latitude: region.latitude, longitude: region.longitude };
    return parkingSpaces
      .filter(space => (selectedFilter === 'all' ? true : space.type === selectedFilter))
      .filter(space =>
        distanceKm(center.latitude, center.longitude, space.lat, space.lng) <= searchRadiusKm
      );
  }, [parkingSpaces, selectedFilter, userLocation, region.latitude, region.longitude, searchRadiusKm]);

  const filters = [
    { id: 'all', label: 'Todos', icon: 'apps' },
    { id: 'car', label: 'Autos', icon: 'car' },
    { id: 'motorcycle', label: 'Motos', icon: 'bicycle' },
    { id: 'disabled', label: 'Discapacidad', icon: 'accessibility' },
  ];

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={region}
        showsUserLocation={true}
        showsMyLocationButton={true}
        provider={PROVIDER_GOOGLE}
      >
        {filteredSpaces.map((space) => (
          <Marker
            key={space.id}
            coordinate={{ latitude: space.lat, longitude: space.lng }}
            onPress={() => handleMarkerPress(space)}
          >
            <View style={[styles.customMarker, { backgroundColor: getMarkerColor(space.status) }]}>
              <Ionicons name={getMarkerIcon(space.type)} size={20} color="#fff" />
              <Text style={styles.markerText}>{space.number ?? 'P'}</Text>
            </View>
            {space.name && (
              <Callout>
                <View style={{ maxWidth: 250 }}>
                  <Text style={{ fontWeight: '600' }}>{space.name}</Text>
                  {space.address ? <Text>{space.address}</Text> : null}
                </View>
              </Callout>
            )}
          </Marker>
        ))}

        {/* Polígono de ejemplo sólo si estamos en fallback CDMX (para no confundir en otras ubicaciones) */}
        {!userLocation && (
          <Polygon
            coordinates={[
              { latitude: 19.4327, longitude: -99.1328 },
              { latitude: 19.4327, longitude: -99.1336 },
              { latitude: 19.4329, longitude: -99.1336 },
              { latitude: 19.4329, longitude: -99.1328 },
            ]}
            strokeColor="#2196F3"
            fillColor="rgba(33, 150, 243, 0.1)"
            strokeWidth={2}
          />
        )}
      </MapView>

      {/* Filtros */}
      <ScrollView 
        horizontal 
        style={styles.filtersContainer}
        showsHorizontalScrollIndicator={false}
      >
        {filters.map((filter) => (
          <TouchableOpacity
            key={filter.id}
            style={[
              styles.filterButton,
              selectedFilter === filter.id && styles.filterButtonActive
            ]}
            onPress={() => setSelectedFilter(filter.id)}
          >
            <Ionicons 
              name={filter.icon} 
              size={20} 
              color={selectedFilter === filter.id ? '#fff' : '#666'} 
            />
            <Text style={[
              styles.filterText,
              selectedFilter === filter.id && styles.filterTextActive
            ]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Selector de radio */}
      <View style={styles.radiusContainer}>
        {[1, 3, 5].map(r => (
          <TouchableOpacity
            key={r}
            style={[styles.radiusChip, searchRadiusKm === r && styles.radiusChipActive]}
            onPress={() => setSearchRadiusKm(r)}
          >
            <Ionicons name="navigate" size={16} color={searchRadiusKm === r ? '#fff' : '#666'} />
            <Text style={[styles.radiusText, searchRadiusKm === r && styles.radiusTextActive]}>
              {r} km
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Contador de resultados */}
      <View style={styles.counter}>
        <Text style={styles.counterText}>
          {loading ? 'Buscando estacionamientos…' : `${filteredSpaces.length} espacios dentro de ${searchRadiusKm} km`}
        </Text>
      </View>

      {errorMsg ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>
            {errorMsg}
            {'\n'}Sugerencias: Amplía el radio (5 km), verifica tu conexión o agrega API Key de Google.
          </Text>
        </View>
      ) : null}

      {/* Atribución OSM */}
      <View style={styles.attribution}>
        <Text style={styles.attributionText}>Datos: © OpenStreetMap contributors</Text>
      </View>

      {/* Leyenda */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#4CAF50' }]} />
          <Text style={styles.legendText}>Disponible</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#F44336' }]} />
          <Text style={styles.legendText}>Ocupado</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#FF9800' }]} />
          <Text style={styles.legendText}>Reservado</Text>
        </View>
      </View>

      {/* Botón flotante para vista 3D */}
      <TouchableOpacity style={styles.fab3D}>
        <Ionicons name="cube" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  customMarker: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  markerText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  filtersContainer: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    paddingHorizontal: 10,
  },
  radiusContainer: {
    position: 'absolute',
    top: 60,
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  radiusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    marginRight: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 2.5,
  },
  radiusChipActive: {
    backgroundColor: '#4CAF50',
  },
  radiusText: {
    marginLeft: 6,
    fontSize: 13,
    color: '#666',
  },
  radiusTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  counter: {
    position: 'absolute',
    top: 110,
    left: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  counterText: {
    color: '#fff',
    fontSize: 12,
  },
  errorBanner: {
    position: 'absolute',
    bottom: 90,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(244,67,54,0.9)',
    padding: 10,
    borderRadius: 8,
  },
  errorText: {
    color: '#fff',
    fontSize: 12,
  },
  attribution: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  attributionText: {
    color: '#333',
    fontSize: 10,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  filterButtonActive: {
    backgroundColor: '#4CAF50',
  },
  filterText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  legend: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  fab3D: {
    position: 'absolute',
    bottom: 150,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
});
