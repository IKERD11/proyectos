import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function AdminDashboard({ navigation }) {
  const [stats, setStats] = useState({
    totalSpaces: 150,
    occupied: 108,
    available: 42,
    revenue: 12450.50,
    todayReservations: 87,
  });

  const [realtimeData, setRealtimeData] = useState([
    { section: 'A', total: 50, occupied: 38, available: 12 },
    { section: 'B', total: 30, occupied: 22, available: 8 },
    { section: 'C', total: 20, occupied: 16, available: 4 },
    { section: 'D', total: 50, occupied: 32, available: 18 },
  ]);

  const [alerts, setAlerts] = useState([
    { id: 1, type: 'warning', message: 'Sección A casi llena (95%)', time: '10:30 AM' },
    { id: 2, type: 'info', message: 'Nuevo usuario registrado', time: '10:15 AM' },
    { id: 3, type: 'security', message: 'Alerta de seguridad: Vehículo C-14', time: '09:45 AM' },
  ]);

  const [recentActivity, setRecentActivity] = useState([
    { id: 1, action: 'check-in', space: 'A-42', plate: 'ABC-123', time: '10:45' },
    { id: 2, action: 'check-out', space: 'B-15', plate: 'XYZ-789', time: '10:40' },
    { id: 3, action: 'reservation', space: 'C-8', plate: 'DEF-456', time: '10:35' },
  ]);

  useEffect(() => {
    // Simular actualización en tiempo real cada 5 segundos
    const interval = setInterval(() => {
      updateRealtimeData();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const updateRealtimeData = () => {
    // Simular cambios en los datos
    setStats(prev => ({
      ...prev,
      occupied: prev.occupied + Math.floor(Math.random() * 3) - 1,
      available: 150 - (prev.occupied + Math.floor(Math.random() * 3) - 1),
    }));
  };

  const getOccupancyPercentage = () => {
    return ((stats.occupied / stats.totalSpaces) * 100).toFixed(1);
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'warning': return 'warning';
      case 'info': return 'information-circle';
      case 'security': return 'shield-checkmark';
      default: return 'alert-circle';
    }
  };

  const getAlertColor = (type) => {
    switch (type) {
      case 'warning': return '#FF9800';
      case 'info': return '#2196F3';
      case 'security': return '#F44336';
      default: return '#666';
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'check-in': return 'log-in';
      case 'check-out': return 'log-out';
      case 'reservation': return 'calendar';
      default: return 'ellipse';
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Panel de Administración</Text>
          <Text style={styles.headerSubtitle}>Monitoreo en Tiempo Real</Text>
        </View>
        <TouchableOpacity style={styles.refreshButton}>
          <Ionicons name="refresh" size={24} color="#4CAF50" />
        </TouchableOpacity>
      </View>

      {/* KPIs Principales */}
      <View style={styles.kpiContainer}>
        <View style={[styles.kpiCard, { backgroundColor: '#4CAF50' }]}>
          <Ionicons name="car" size={32} color="#fff" />
          <Text style={styles.kpiValue}>{stats.available}</Text>
          <Text style={styles.kpiLabel}>Disponibles</Text>
        </View>

        <View style={[styles.kpiCard, { backgroundColor: '#F44336' }]}>
          <Ionicons name="close-circle" size={32} color="#fff" />
          <Text style={styles.kpiValue}>{stats.occupied}</Text>
          <Text style={styles.kpiLabel}>Ocupados</Text>
        </View>

        <View style={[styles.kpiCard, { backgroundColor: '#2196F3' }]}>
          <Ionicons name="calendar" size={32} color="#fff" />
          <Text style={styles.kpiValue}>{stats.todayReservations}</Text>
          <Text style={styles.kpiLabel}>Reservas Hoy</Text>
        </View>
      </View>

      {/* Ocupación General */}
      <View style={styles.occupancyCard}>
        <Text style={styles.cardTitle}>Ocupación General</Text>
        <View style={styles.occupancyContent}>
          <View style={styles.circularProgress}>
            <Text style={styles.percentageText}>{getOccupancyPercentage()}%</Text>
          </View>
          <View style={styles.occupancyStats}>
            <View style={styles.occupancyStat}>
              <View style={[styles.statDot, { backgroundColor: '#4CAF50' }]} />
              <Text style={styles.statText}>{stats.available} Disponibles</Text>
            </View>
            <View style={styles.occupancyStat}>
              <View style={[styles.statDot, { backgroundColor: '#F44336' }]} />
              <Text style={styles.statText}>{stats.occupied} Ocupados</Text>
            </View>
            <View style={styles.occupancyStat}>
              <View style={[styles.statDot, { backgroundColor: '#999' }]} />
              <Text style={styles.statText}>{stats.totalSpaces} Total</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Ingresos */}
      <View style={styles.revenueCard}>
        <Ionicons name="cash" size={32} color="#4CAF50" />
        <View style={styles.revenueInfo}>
          <Text style={styles.revenueLabel}>Ingresos del Día</Text>
          <Text style={styles.revenueValue}>${stats.revenue.toFixed(2)} MXN</Text>
        </View>
        <Ionicons name="trending-up" size={24} color="#4CAF50" />
      </View>

      {/* Estado por Sección */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Estado por Sección</Text>
        {realtimeData.map((section) => (
          <View key={section.section} style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionName}>Sección {section.section}</Text>
              <Text style={styles.sectionCapacity}>
                {section.occupied}/{section.total}
              </Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View
                style={[
                  styles.progressBar,
                  { width: `${(section.occupied / section.total) * 100}%` },
                  {
                    backgroundColor:
                      (section.occupied / section.total) > 0.9
                        ? '#F44336'
                        : (section.occupied / section.total) > 0.7
                        ? '#FF9800'
                        : '#4CAF50',
                  },
                ]}
              />
            </View>
            <Text style={styles.sectionAvailable}>
              {section.available} espacios disponibles
            </Text>
          </View>
        ))}
      </View>

      {/* Alertas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Alertas y Notificaciones</Text>
        {alerts.map((alert) => (
          <View key={alert.id} style={styles.alertCard}>
            <View
              style={[
                styles.alertIcon,
                { backgroundColor: getAlertColor(alert.type) + '20' },
              ]}
            >
              <Ionicons
                name={getAlertIcon(alert.type)}
                size={24}
                color={getAlertColor(alert.type)}
              />
            </View>
            <View style={styles.alertContent}>
              <Text style={styles.alertMessage}>{alert.message}</Text>
              <Text style={styles.alertTime}>{alert.time}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Actividad Reciente */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actividad Reciente</Text>
        {recentActivity.map((activity) => (
          <View key={activity.id} style={styles.activityCard}>
            <View style={styles.activityIcon}>
              <Ionicons name={getActionIcon(activity.action)} size={20} color="#4CAF50" />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activitySpace}>Espacio {activity.space}</Text>
              <Text style={styles.activityPlate}>Placa: {activity.plate}</Text>
            </View>
            <Text style={styles.activityTime}>{activity.time}</Text>
          </View>
        ))}
      </View>

      {/* Acciones Rápidas */}
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="bar-chart" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Reportes</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="settings" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Configuración</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="download" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Exportar</Text>
        </TouchableOpacity>
      </View>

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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  kpiContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  kpiValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
  },
  kpiLabel: {
    fontSize: 12,
    color: '#fff',
    marginTop: 4,
  },
  occupancyCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 20,
    borderRadius: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  occupancyContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circularProgress: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 8,
    borderColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  percentageText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  occupancyStats: {
    flex: 1,
  },
  occupancyStat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  statText: {
    fontSize: 14,
    color: '#666',
  },
  revenueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 20,
    borderRadius: 12,
  },
  revenueInfo: {
    flex: 1,
    marginLeft: 15,
  },
  revenueLabel: {
    fontSize: 14,
    color: '#666',
  },
  revenueValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginTop: 4,
  },
  section: {
    backgroundColor: '#fff',
    marginBottom: 10,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  sectionCard: {
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  sectionCapacity: {
    fontSize: 16,
    color: '#666',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
  },
  sectionAvailable: {
    fontSize: 12,
    color: '#666',
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    marginBottom: 10,
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  alertContent: {
    flex: 1,
  },
  alertMessage: {
    fontSize: 14,
    color: '#333',
  },
  alertTime: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    marginBottom: 10,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  activityContent: {
    flex: 1,
  },
  activitySpace: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  activityPlate: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  activityTime: {
    fontSize: 12,
    color: '#999',
  },
  quickActions: {
    flexDirection: 'row',
    padding: 20,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 5,
  },
});
