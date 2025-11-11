import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as Speech from 'expo-speech';
import { fetchOverpassParkings } from '../services/overpass';
import { fetchNearbyParkings } from '../services/googlePlaces';
import customPoints from '../services/customPoints';
import { getRouteWithOSRM } from '../services/routes';

export default function NavigationScreen({ route, navigation }) {
  const { spaceNumber, destination } = route.params || {};
  // Límites para asegurar destinos cercanos
  const NEARBY_RADIUS_METERS = 3000; // radio de búsqueda ampliado
  const MAX_ALLOWED_DEST_DISTANCE_KM = 50; // permitir destinos más lejanos para asegurar sugerencia

  const [userLocation, setUserLocation] = useState(null);
  const [routePath, setRoutePath] = useState([]); // coordenadas de la polilínea
  const [distance, setDistance] = useState(0); // distancia restante (m)
  const [eta, setEta] = useState(0); // ETA en minutos
  const [currentStep, setCurrentStep] = useState(null); // paso actual (instrucción)
  const [allSteps, setAllSteps] = useState([]); // lista completa de pasos
  const [routeMeta, setRouteMeta] = useState(null); // objeto ruta completo
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [destinationCoords, setDestinationCoords] = useState(destination || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    startNavigation();
  }, []);

  const startNavigation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const last = await Location.getLastKnownPositionAsync();
        // Evitar usar ubicaciones antiguas que podrían estar muy lejos (p.ej., CDMX)
        const isLastFresh = last && (Date.now() - new Date(last.timestamp).getTime() < 2 * 60 * 1000);
        const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
        const location = isLastFresh ? last : current;
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        
        // Normalizar destino entrante (puede venir como lat/lng o latitude/longitude)
        const normalizeCoord = (obj) => obj ? ({ latitude: obj.latitude ?? obj.lat, longitude: obj.longitude ?? obj.lng, name: obj.name }) : null;
        const incomingDest = normalizeCoord(destinationCoords || destination);

        let selectedDest = null;

        // Validar destino entrante: si está demasiado lejos, lo ignoramos
        if (incomingDest) {
          const dToIncoming = calculateDistance(
            { latitude: location.coords.latitude, longitude: location.coords.longitude },
            { latitude: incomingDest.latitude, longitude: incomingDest.longitude }
          );
          if (dToIncoming <= MAX_ALLOWED_DEST_DISTANCE_KM) {
            selectedDest = incomingDest;
          }
        }

        // Si no hay destino válido, buscar el más cercano con Overpass, luego Google, luego customPoints
        if (!selectedDest) {
          setLoading(true);
          let candidateList = [];
          try {
            const nearbyOSM = await fetchOverpassParkings(location.coords.latitude, location.coords.longitude, NEARBY_RADIUS_METERS);
            if (nearbyOSM && nearbyOSM.length) {
              candidateList = candidateList.concat(nearbyOSM.map(p => ({ lat: p.lat, lng: p.lng, name: p.name })));
            }
          } catch (e) {
            console.warn('Overpass falló en navegación, se intentará Google Places:', e?.message || e);
          }
          if (!candidateList.length) {
            try {
              const nearbyGoogle = await fetchNearbyParkings(location.coords.latitude, location.coords.longitude, NEARBY_RADIUS_METERS);
              if (nearbyGoogle && nearbyGoogle.length) {
                candidateList = candidateList.concat(nearbyGoogle.map(p => ({ lat: p.lat, lng: p.lng, name: p.name })));
              }
            } catch (e) {
              console.warn('Google Places falló en navegación:', e?.message || e);
            }
          }
          if (!candidateList.length) {
            candidateList = candidateList.concat(customPoints.map(p => ({ lat: p.lat, lng: p.lng, name: p.name })));
          }
          // Ordenar por distancia y tomar el primero válido
          if (candidateList.length) {
            const sorted = candidateList
              .map(p => ({
                ...p,
                _d: calculateDistance({ latitude: location.coords.latitude, longitude: location.coords.longitude }, { latitude: p.lat, longitude: p.lng })
              }))
              .sort((a, b) => a._d - b._d);
            if (sorted[0]) {
              // Si no entra en el umbral, aún así sugerimos la más cercana como último recurso
              if (sorted[0]._d > MAX_ALLOWED_DEST_DISTANCE_KM) {
                console.warn('Destino más cercano está lejos, pero se sugerirá igualmente para generar ruta. Distancia (km):', sorted[0]._d.toFixed(2));
              }
              selectedDest = { latitude: sorted[0].lat, longitude: sorted[0].lng, name: sorted[0].name };
            }
          }
          setLoading(false);
        }

        // Si encontramos un destino cercano, lo establecemos y generamos ruta
        if (selectedDest) {
          setDestinationCoords(selectedDest);
          generateRoute(location.coords, selectedDest);
          if (voiceEnabled) {
            Speech.speak(
              `Iniciando navegación hacia un estacionamiento cercano${selectedDest.name ? ", " + selectedDest.name : ''}.`,
              { language: 'es-ES' }
            );
          }
        } else {
          // Último recurso: fijar A-42 (si existe) ignorando distancia
          const a42 = customPoints.find(p => p.id === 'A-42') || customPoints[0];
          if (a42) {
            const forced = { latitude: a42.lat, longitude: a42.lng, name: a42.name };
            setDestinationCoords(forced);
            generateRoute({ latitude: location.coords.latitude, longitude: location.coords.longitude }, forced);
            if (voiceEnabled) {
              Speech.speak('No se encontraron lugares cercanos. Te mostraremos una ruta sugerida de ejemplo.', { language: 'es-ES' });
            }
          } else {
            Alert.alert(
              'Sin lugares cercanos',
              'No encontramos estacionamientos cercanos. Activa la ubicación, amplía el radio o selecciona un destino en el mapa.',
            );
          }
        }
        
        // Iniciar seguimiento en tiempo real
        Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 1000,
            distanceInterval: 1,
          },
          (newLocation) => {
            setUserLocation({
              latitude: newLocation.coords.latitude,
              longitude: newLocation.coords.longitude,
            });
            if (destinationCoords) {
              updateNavigation(newLocation.coords, destinationCoords);
            }
          }
        );

        // Dar instrucción inicial por voz
        // Nota: ya damos un mensaje al fijar destino; evitamos mensajes redundantes aquí.
      } else {
        Alert.alert('Ubicación desactivada', 'Activa los permisos de ubicación para navegar a lugares cercanos.');
      }
    } catch (error) {
      console.error('Error starting navigation:', error);
      Alert.alert('Error', 'No se pudo iniciar la navegación');
    }
  };

  const generateRoute = async (currentCoords, dest) => {
    try {
      const route = await getRouteWithOSRM(
        { latitude: currentCoords.latitude, longitude: currentCoords.longitude },
        { latitude: dest.latitude, longitude: dest.longitude }
      );
      setRouteMeta(route);
      setRoutePath(route.coordinates);
      setAllSteps(route.steps);
      setCurrentStep(route.steps[0] || null);
      setDistance(route.distanceMeters); // en metros directo de OSRM
      setEta(Math.max(1, Math.round(route.durationSeconds / 60)));
    } catch (e) {
      console.warn('Fallo ruta OSRM, usando línea recta fallback:', e.message);
      // Fallback a línea recta si falla OSRM
      const fallback = [
        { latitude: currentCoords.latitude, longitude: currentCoords.longitude },
        { latitude: dest.latitude, longitude: dest.longitude },
      ];
      setRoutePath(fallback);
      const dKm = calculateDistance(currentCoords, dest);
      setDistance(dKm * 1000);
      setEta(Math.max(1, Math.round((dKm / 40) * 60))); // asumir 40 km/h vehículo urbano
      setAllSteps([]);
      setCurrentStep({ instruction: 'Continúa hacia el destino' });
    }
  };

  const updateNavigation = (currentCoords, dest) => {
    if (!routeMeta) return;
    // Calcular distancia restante usando última coordenada de la ruta
    const lastCoord = routeMeta.coordinates[routeMeta.coordinates.length - 1];
    const dRemainingStraight = calculateDistance(currentCoords, lastCoord) * 1000; // línea recta final metros
    // Heurística: si estamos muy cerca del final (<40 m), finalizar
    if (dRemainingStraight < 40) {
      setDistance(0);
      setEta(0);
      setCurrentStep({ instruction: 'Has llegado a tu destino' });
      if (voiceEnabled) Speech.speak('Has llegado a tu destino', { language: 'es-ES' });
      Alert.alert(
        '¡Llegaste!',
        destination?.name ? `Llegaste a ${destination?.name}` : `Estás en tu destino`,
        [{ text: 'Finalizar', onPress: () => navigation.goBack() }]
      );
      return;
    }

    // Recalcular distancia restante aproximando con línea recta + factor de ruta
    // Si tenemos distancia total de ruta y ya recorrimos parte, estimar.
    if (routeMeta.distanceMeters && routePath.length) {
      // Encontrar punto de la ruta más cercano al usuario para estimar progreso.
      let minIdx = 0;
      let minDist = Infinity;
      routeMeta.coordinates.forEach((c, idx) => {
        const d = calculateDistance(currentCoords, c) * 1000;
        if (d < minDist) { minDist = d; minIdx = idx; }
      });
      const traveledKm = (routeMeta.cumulativeByIndex?.[minIdx] || 0);
      const totalKm = routeMeta.distanceMeters / 1000;
      const remainingKm = Math.max(0, totalKm - traveledKm);
      const remainingMeters = remainingKm * 1000;
      setDistance(remainingMeters);
      const avgSpeedMps = (routeMeta.distanceMeters / routeMeta.durationSeconds) || 8; // m/s
      setEta(Math.max(1, Math.round((remainingMeters / avgSpeedMps) / 60)));

      // Determinar paso actual según index cercano
      if (allSteps.length) {
        // Buscar el primer paso cuya ubicación esté más adelante del índice actual
        let stepFound = allSteps[allSteps.length - 1];
        for (const st of allSteps) {
          if (!st.location) continue;
            const distToStep = calculateDistance(currentCoords, st.location) * 1000;
            if (distToStep > 8) { // aún falta para ese paso
              stepFound = st; break;
            }
        }
        if (!currentStep || currentStep.instruction !== stepFound.instruction) {
          setCurrentStep(stepFound);
          if (voiceEnabled && stepFound.instruction && !stepFound.instruction.startsWith('Has llegado')) {
            Speech.speak(stepFound.instruction, { language: 'es-ES' });
          }
        }
      }
    }
  };

  const calculateDistance = (coord1, coord2) => {
    // Fórmula de Haversine simplificada
    const R = 6371; // Radio de la Tierra en km
    const dLat = (coord2.latitude - coord1.latitude) * Math.PI / 180;
    const dLon = (coord2.longitude - coord1.longitude) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(coord1.latitude * Math.PI / 180) * Math.cos(coord2.latitude * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const toggleVoice = () => {
    setVoiceEnabled(!voiceEnabled);
    if (!voiceEnabled) {
      Speech.speak('Asistente de voz activado', { language: 'es-ES' });
    }
  };

  // Si aún no tenemos usuario o destino, mostrar carga
  if (!userLocation || (!destinationCoords && loading)) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="navigate" size={64} color="#4CAF50" />
        <Text style={styles.loadingText}>{!userLocation ? 'Obteniendo ubicación...' : 'Buscando estacionamiento cercano...'}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={{
          ...userLocation,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }}
        showsUserLocation={true}
        followsUserLocation={true}
        provider={PROVIDER_GOOGLE}
      >
        {/* Ruta */}
        <Polyline
          coordinates={routePath}
          strokeColor="#4CAF50"
          strokeWidth={5}
        />

        {/* Marcador de destino */}
        {destinationCoords && (
        <Marker coordinate={destinationCoords}>
          <View style={styles.destinationMarker}>
            <Ionicons name="flag" size={24} color="#fff" />
            <Text style={styles.markerText}>{spaceNumber}</Text>
          </View>
        </Marker>
        )}
      </MapView>

      {/* Información de navegación */}
      <View style={styles.infoContainer}>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="navigate" size={32} color="#4CAF50" />
              <Text style={styles.infoLabel}>Destino</Text>
              <Text style={styles.infoValue}>{spaceNumber}</Text>
            </View>
            <View style={styles.dividerVertical} />
            <View style={styles.infoItem}>
              <Ionicons name="speedometer" size={32} color="#2196F3" />
              <Text style={styles.infoLabel}>Distancia</Text>
              <Text style={styles.infoValue}>{distance.toFixed(0)}m</Text>
            </View>
            <View style={styles.dividerVertical} />
            <View style={styles.infoItem}>
              <Ionicons name="time" size={32} color="#FF9800" />
              <Text style={styles.infoLabel}>ETA</Text>
              <Text style={styles.infoValue}>{eta} min</Text>
            </View>
          </View>
        </View>

        {/* Instrucciones de navegación */}
        <View style={styles.instructionCard}>
          <Ionicons name="arrow-forward" size={32} color="#4CAF50" />
          <View style={styles.instructionText}>
            <Text style={styles.instructionTitle}>{currentStep?.instruction || 'Calculando ruta...'}</Text>
            <Text style={styles.instructionSubtitle}>
              ETA {eta} min • {(distance/1000).toFixed(2)} km restantes
            </Text>
          </View>
        </View>
      </View>

      {/* Controles */}
      <View style={styles.controls}>
        <TouchableOpacity 
          style={[styles.controlButton, voiceEnabled && styles.controlButtonActive]}
          onPress={toggleVoice}
        >
          <Ionicons 
            name={voiceEnabled ? "volume-high" : "volume-mute"} 
            size={24} 
            color="#fff" 
          />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.controlButton}
          onPress={() => {
            if (voiceEnabled) {
              Speech.speak(
                `Te encuentras a ${distance.toFixed(0)} metros del destino`,
                { language: 'es-ES' }
              );
            }
          }}
        >
          <Ionicons name="information-circle" size={24} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.controlButton, styles.cancelButton]}
          onPress={() => {
            Alert.alert(
              'Cancelar Navegación',
              '¿Estás seguro de que deseas cancelar?',
              [
                { text: 'No', style: 'cancel' },
                { text: 'Sí', onPress: () => navigation.goBack() },
              ]
            );
          }}
        >
          <Ionicons name="close" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
    marginTop: 20,
  },
  map: {
    flex: 1,
  },
  destinationMarker: {
    backgroundColor: '#4CAF50',
    padding: 10,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  markerText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 10,
    marginTop: 2,
  },
  infoContainer: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  infoItem: {
    alignItems: 'center',
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 2,
  },
  dividerVertical: {
    width: 1,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 10,
  },
  instructionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginTop: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  instructionText: {
    flex: 1,
    marginLeft: 15,
  },
  instructionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  instructionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  controls: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  controlButtonActive: {
    backgroundColor: '#4CAF50',
  },
  cancelButton: {
    backgroundColor: '#F44336',
  },
});
