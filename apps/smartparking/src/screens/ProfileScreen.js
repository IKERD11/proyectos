import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState({
    name: 'Usuario Demo',
    email: 'usuario@smartparking.com',
    phone: '+52 555 123 4567',
    points: 1250,
    level: 'Gold',
  });

  const [preferences, setPreferences] = useState({
    notifications: true,
    ecoMode: true,
    voiceAssistant: true,
    darkMode: false,
  });

  const [vehicles, setVehicles] = useState([
    { id: 1, plate: 'ABC-123', type: 'Automóvil', color: 'Azul', default: true },
    { id: 2, plate: 'XYZ-789', type: 'Motocicleta', color: 'Negro', default: false },
  ]);

  const handleLogout = async () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que deseas salir?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Salir',
          onPress: async () => {
            await AsyncStorage.removeItem('userToken');
            // La app manejará automáticamente el cambio de estado
          },
        },
      ]
    );
  };

  const menuItems = [
    {
      icon: 'time',
      title: 'Historial de Uso',
      subtitle: 'Ver tus reservas anteriores',
      onPress: () => Alert.alert('Historial', 'Funcionalidad en desarrollo'),
    },
    {
      icon: 'card',
      title: 'Métodos de Pago',
      subtitle: 'Gestionar tarjetas y pagos',
      onPress: () => navigation.navigate('Payment'),
    },
    {
      icon: 'star',
      title: 'Programa de Fidelidad',
      subtitle: `${user.points} puntos • Nivel ${user.level}`,
      onPress: () => Alert.alert('Puntos', 'Sistema de recompensas activo'),
    },
    {
      icon: 'shield-checkmark',
      title: 'Alertas de Seguridad',
      subtitle: 'Configurar notificaciones de vehículo',
      onPress: () => Alert.alert('Seguridad', 'Alertas configuradas'),
    },
    {
      icon: 'language',
      title: 'Idioma',
      subtitle: 'Español',
      onPress: () => Alert.alert('Idioma', 'Español, English, Français disponibles'),
    },
    {
      icon: 'accessibility',
      title: 'Accesibilidad',
      subtitle: 'Opciones de accesibilidad',
      onPress: () => navigation.navigate('Settings'),
    },
    {
      icon: 'help-circle',
      title: 'Ayuda y Soporte',
      subtitle: 'Centro de ayuda',
      onPress: () => Alert.alert('Ayuda', 'Contacto: soporte@smartparking.com'),
    },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Header del Perfil */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={48} color="#fff" />
        </View>
        <Text style={styles.userName}>{user.name}</Text>
        <Text style={styles.userEmail}>{user.email}</Text>
        
        {/* Badge de nivel */}
        <View style={styles.levelBadge}>
          <Ionicons name="star" size={16} color="#FFD700" />
          <Text style={styles.levelText}>{user.level} Member</Text>
        </View>
      </View>

      {/* Puntos de Fidelidad */}
      <View style={styles.pointsCard}>
        <View style={styles.pointsHeader}>
          <Ionicons name="trophy" size={32} color="#FFD700" />
          <View style={styles.pointsInfo}>
            <Text style={styles.pointsTitle}>Puntos de Fidelidad</Text>
            <Text style={styles.pointsValue}>{user.points} puntos</Text>
          </View>
        </View>
        <View style={styles.pointsProgress}>
          <View style={[styles.progressBar, { width: '65%' }]} />
        </View>
        <Text style={styles.pointsSubtext}>
          250 puntos más para nivel Platinum
        </Text>
      </View>

      {/* Vehículos */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Mis Vehículos</Text>
          <TouchableOpacity>
            <Ionicons name="add-circle" size={24} color="#4CAF50" />
          </TouchableOpacity>
        </View>
        {vehicles.map((vehicle) => (
          <View key={vehicle.id} style={styles.vehicleCard}>
            <View style={styles.vehicleIcon}>
              <Ionicons 
                name={vehicle.type === 'Automóvil' ? 'car' : 'bicycle'} 
                size={24} 
                color="#4CAF50" 
              />
            </View>
            <View style={styles.vehicleInfo}>
              <Text style={styles.vehiclePlate}>{vehicle.plate}</Text>
              <Text style={styles.vehicleDetails}>
                {vehicle.type} • {vehicle.color}
              </Text>
            </View>
            {vehicle.default && (
              <View style={styles.defaultBadge}>
                <Text style={styles.defaultText}>Principal</Text>
              </View>
            )}
          </View>
        ))}
      </View>

      {/* Preferencias */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferencias</Text>
        
        <View style={styles.preferenceItem}>
          <View style={styles.preferenceInfo}>
            <Ionicons name="notifications" size={24} color="#666" />
            <View style={styles.preferenceText}>
              <Text style={styles.preferenceTitle}>Notificaciones</Text>
              <Text style={styles.preferenceSubtitle}>
                Recibir alertas sobre ocupación
              </Text>
            </View>
          </View>
          <Switch
            value={preferences.notifications}
            onValueChange={(value) =>
              setPreferences({ ...preferences, notifications: value })
            }
            trackColor={{ false: '#767577', true: '#4CAF50' }}
          />
        </View>

        <View style={styles.preferenceItem}>
          <View style={styles.preferenceInfo}>
            <Ionicons name="leaf" size={24} color="#666" />
            <View style={styles.preferenceText}>
              <Text style={styles.preferenceTitle}>Modo Ecológico</Text>
              <Text style={styles.preferenceSubtitle}>
                Espacios cercanos a la entrada
              </Text>
            </View>
          </View>
          <Switch
            value={preferences.ecoMode}
            onValueChange={(value) =>
              setPreferences({ ...preferences, ecoMode: value })
            }
            trackColor={{ false: '#767577', true: '#4CAF50' }}
          />
        </View>

        <View style={styles.preferenceItem}>
          <View style={styles.preferenceInfo}>
            <Ionicons name="volume-high" size={24} color="#666" />
            <View style={styles.preferenceText}>
              <Text style={styles.preferenceTitle}>Asistente de Voz</Text>
              <Text style={styles.preferenceSubtitle}>
                Instrucciones por voz
              </Text>
            </View>
          </View>
          <Switch
            value={preferences.voiceAssistant}
            onValueChange={(value) =>
              setPreferences({ ...preferences, voiceAssistant: value })
            }
            trackColor={{ false: '#767577', true: '#4CAF50' }}
          />
        </View>
      </View>

      {/* Menú de opciones */}
      <View style={styles.section}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={item.onPress}
          >
            <View style={styles.menuIcon}>
              <Ionicons name={item.icon} size={24} color="#4CAF50" />
            </View>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#999" />
          </TouchableOpacity>
        ))}
      </View>

      {/* Botón de Cerrar Sesión */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out" size={24} color="#F44336" />
        <Text style={styles.logoutText}>Cerrar Sesión</Text>
      </TouchableOpacity>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    padding: 30,
    paddingTop: 40,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  userEmail: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 5,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 15,
  },
  levelText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 5,
  },
  pointsCard: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  pointsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pointsInfo: {
    flex: 1,
    marginLeft: 15,
  },
  pointsTitle: {
    fontSize: 16,
    color: '#666',
  },
  pointsValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  pointsProgress: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    marginTop: 15,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFD700',
  },
  pointsSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
  section: {
    backgroundColor: '#fff',
    marginBottom: 10,
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    marginBottom: 10,
  },
  vehicleIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  vehicleInfo: {
    flex: 1,
    marginLeft: 15,
  },
  vehiclePlate: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  vehicleDetails: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  defaultBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  defaultText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  preferenceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  preferenceInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  preferenceText: {
    flex: 1,
    marginLeft: 15,
  },
  preferenceTitle: {
    fontSize: 16,
    color: '#333',
  },
  preferenceSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContent: {
    flex: 1,
    marginLeft: 15,
  },
  menuTitle: {
    fontSize: 16,
    color: '#333',
  },
  menuSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 20,
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F44336',
  },
  logoutText: {
    color: '#F44336',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
