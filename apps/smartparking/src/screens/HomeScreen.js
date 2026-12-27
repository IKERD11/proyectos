import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as Speech from 'expo-speech';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [stats, setStats] = useState({
    totalSpaces: 150,
    availableSpaces: 42,
    carsAvailable: 30,
    motorcyclesAvailable: 8,
    disabledAvailable: 4,
  });
  const [userLocation, setUserLocation] = useState(null);
  const [recentReservation, setRecentReservation] = useState(null);

  useEffect(() => {
    requestLocationPermission();
    loadRecentReservation();
  }, []);

  const requestLocationPermission = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        let location = await Location.getCurrentPositionAsync({});
        setUserLocation(location.coords);
      }
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const loadRecentReservation = async () => {
    // Simulación de reserva reciente
    setRecentReservation({
      spaceNumber: 'A-42',
      type: 'Automóvil',
      date: new Date(),
      qrCode: 'PARK-A42-2025',
    });
  };

  const speakWelcome = () => {
    Speech.speak(
      'Bienvenido a Smart Parking. Hay ' + stats.availableSpaces + ' espacios disponibles.',
      { language: 'es-ES' }
    );
  };

  const quickActions = [
    {
      title: 'Escanear QR',
      icon: 'qr-code',
      color: '#2196F3',
      onPress: () => navigation.navigate('QRScanner'),
    },
    {
      title: 'Navegar',
      icon: 'navigate',
      color: '#FF9800',
      onPress: () => {
        if (recentReservation) {
          navigation.navigate('Navigation', { spaceNumber: recentReservation.spaceNumber });
        } else {
          Alert.alert('Sin Reserva', 'Primero debes reservar un espacio');
        }
      },
    },
    {
      title: 'Ver Mapa',
      icon: 'map',
      color: '#4CAF50',
      onPress: () => navigation.navigate('Mapa'),
    },
    {
      title: 'Pagar',
      icon: 'card',
      color: '#9C27B0',
      onPress: () => navigation.navigate('Payment'),
    },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Header con saludo */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>¡Hola Usuario!</Text>
          <Text style={styles.subtitle}>Estaciona inteligentemente</Text>
        </View>
        <TouchableOpacity onPress={speakWelcome} style={styles.voiceButton}>
          <Ionicons name="volume-high" size={28} color="#4CAF50" />
        </TouchableOpacity>
      </View>

      {/* Estadísticas en tiempo real */}
      <View style={styles.statsContainer}>
        <Text style={styles.sectionTitle}>Disponibilidad en Tiempo Real</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: '#4CAF50' }]}>
            <Ionicons name="checkmark-circle" size={32} color="#fff" />
            <Text style={styles.statNumber}>{stats.availableSpaces}</Text>
            <Text style={styles.statLabel}>Disponibles</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#FF5722' }]}>
            <Ionicons name="close-circle" size={32} color="#fff" />
            <Text style={styles.statNumber}>{stats.totalSpaces - stats.availableSpaces}</Text>
            <Text style={styles.statLabel}>Ocupados</Text>
          </View>
        </View>

        {/* Desglose por tipo */}
        <View style={styles.breakdownContainer}>
          <View style={styles.breakdownItem}>
            <Ionicons name="car" size={24} color="#2196F3" />
            <Text style={styles.breakdownText}>{stats.carsAvailable} Autos</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Ionicons name="bicycle" size={24} color="#FF9800" />
            <Text style={styles.breakdownText}>{stats.motorcyclesAvailable} Motos</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Ionicons name="accessibility" size={24} color="#9C27B0" />
            <Text style={styles.breakdownText}>{stats.disabledAvailable} Discapacidad</Text>
          </View>
        </View>
      </View>

      {/* Reserva Activa */}
      {recentReservation && (
        <View style={styles.activeReservation}>
          <View style={styles.reservationHeader}>
            <Ionicons name="bookmark" size={24} color="#4CAF50" />
            <Text style={styles.reservationTitle}>Reserva Activa</Text>
          </View>
          <View style={styles.reservationDetails}>
            <View style={styles.reservationRow}>
              <Text style={styles.reservationLabel}>Espacio:</Text>
              <Text style={styles.reservationValue}>{recentReservation.spaceNumber}</Text>
            </View>
            <View style={styles.reservationRow}>
              <Text style={styles.reservationLabel}>Tipo:</Text>
              <Text style={styles.reservationValue}>{recentReservation.type}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.navigateButton}
            onPress={() => navigation.navigate('Navigation', { spaceNumber: recentReservation.spaceNumber })}
          >
            <Ionicons name="navigate" size={20} color="#fff" />
            <Text style={styles.navigateButtonText}>Guíame hasta allí</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Acciones Rápidas */}
      <View style={styles.quickActionsContainer}>
        <Text style={styles.sectionTitle}>Acciones Rápidas</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.actionCard, { backgroundColor: action.color }]}
              onPress={action.onPress}
            >
              <Ionicons name={action.icon} size={32} color="#fff" />
              <Text style={styles.actionText}>{action.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Modo Ecológico */}
      <View style={styles.ecoMode}>
        <Ionicons name="leaf" size={24} color="#4CAF50" />
        <View style={styles.ecoContent}>
          <Text style={styles.ecoTitle}>Modo Ecológico Activo</Text>
          <Text style={styles.ecoText}>
            Te recomendaremos espacios cercanos a la entrada para reducir emisiones
          </Text>
        </View>
      </View>

      {/* Alertas de Seguridad */}
      <TouchableOpacity style={styles.securityAlert}>
        <Ionicons name="shield-checkmark" size={24} color="#2196F3" />
        <View style={styles.alertContent}>
          <Text style={styles.alertTitle}>Sistema de Seguridad</Text>
          <Text style={styles.alertText}>Todas las zonas monitoreadas</Text>
        </View>
        <Ionicons name="chevron-forward" size={24} color="#999" />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  voiceButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#fff',
    marginTop: 4,
  },
  breakdownContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  breakdownItem: {
    alignItems: 'center',
  },
  breakdownText: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
  activeReservation: {
    margin: 20,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  reservationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  reservationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  reservationDetails: {
    marginBottom: 15,
  },
  reservationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  reservationLabel: {
    fontSize: 14,
    color: '#666',
  },
  reservationValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  navigateButton: {
    flexDirection: 'row',
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navigateButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  quickActionsContainer: {
    padding: 20,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionCard: {
    width: (width - 50) / 2,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  actionText: {
    color: '#fff',
    fontWeight: 'bold',
    marginTop: 8,
    fontSize: 14,
  },
  ecoMode: {
    flexDirection: 'row',
    margin: 20,
    padding: 15,
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
  },
  ecoContent: {
    flex: 1,
    marginLeft: 12,
  },
  ecoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  ecoText: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 4,
  },
  securityAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 20,
    marginTop: 0,
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  alertContent: {
    flex: 1,
    marginLeft: 12,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  alertText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
});
