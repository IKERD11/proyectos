import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function ReservationScreen({ navigation, route }) {
  const [selectedType, setSelectedType] = useState('car');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [duration, setDuration] = useState('2');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [ecoMode, setEcoMode] = useState(true);

  const spaceFromMap = route?.params?.space;

  const vehicleTypes = [
    { id: 'car', label: 'Automóvil', icon: 'car', available: 30 },
    { id: 'motorcycle', label: 'Motocicleta', icon: 'bicycle', available: 8 },
    { id: 'disabled', label: 'Discapacidad', icon: 'accessibility', available: 4 },
  ];

  const handleReservation = () => {
    if (!vehiclePlate.trim()) {
      Alert.alert('Error', 'Por favor ingresa la placa del vehículo');
      return;
    }

    const reservation = {
      type: selectedType,
      date: selectedDate,
      time: selectedTime,
      duration: duration,
      plate: vehiclePlate,
      ecoMode: ecoMode,
      spaceNumber: spaceFromMap ? spaceFromMap.id : generateSpaceNumber(),
    };

    Alert.alert(
      'Reserva Exitosa',
      `Espacio ${reservation.spaceNumber} reservado para ${selectedDate.toLocaleDateString()}`,
      [
        {
          text: 'Ver Detalles',
          onPress: () => navigation.navigate('Inicio'),
        },
        {
          text: 'Pagar Ahora',
          onPress: () => navigation.navigate('Payment', { reservation }),
        },
      ]
    );
  };

  const generateSpaceNumber = () => {
    const sections = { car: 'A', motorcycle: 'B', disabled: 'C' };
    const section = sections[selectedType];
    const number = Math.floor(Math.random() * 50) + 1;
    return `${section}-${number}`;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="calendar" size={32} color="#4CAF50" />
        <Text style={styles.headerTitle}>Nueva Reserva</Text>
      </View>

      {/* Tipo de Vehículo */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tipo de Vehículo</Text>
        <View style={styles.vehicleTypes}>
          {vehicleTypes.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={[
                styles.vehicleCard,
                selectedType === type.id && styles.vehicleCardActive
              ]}
              onPress={() => setSelectedType(type.id)}
            >
              <Ionicons 
                name={type.icon} 
                size={32} 
                color={selectedType === type.id ? '#4CAF50' : '#999'} 
              />
              <Text style={[
                styles.vehicleLabel,
                selectedType === type.id && styles.vehicleLabelActive
              ]}>
                {type.label}
              </Text>
              <Text style={styles.availableText}>{type.available} disponibles</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Datos del Vehículo */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Datos del Vehículo</Text>
        <View style={styles.inputContainer}>
          <Ionicons name="pricetag" size={20} color="#666" />
          <TextInput
            style={styles.input}
            placeholder="Placa del vehículo (ej: ABC-123)"
            value={vehiclePlate}
            onChangeText={setVehiclePlate}
            autoCapitalize="characters"
          />
        </View>
      </View>

      {/* Fecha y Hora */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Fecha y Hora</Text>
        
        <TouchableOpacity 
          style={styles.dateButton}
          onPress={() => setShowDatePicker(true)}
        >
          <Ionicons name="calendar-outline" size={20} color="#4CAF50" />
          <Text style={styles.dateText}>{selectedDate.toLocaleDateString()}</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.dateButton}
          onPress={() => setShowTimePicker(true)}
        >
          <Ionicons name="time-outline" size={20} color="#4CAF50" />
          <Text style={styles.dateText}>
            {selectedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display="default"
            onChange={(event, date) => {
              setShowDatePicker(false);
              if (date) setSelectedDate(date);
            }}
            minimumDate={new Date()}
          />
        )}

        {showTimePicker && (
          <DateTimePicker
            value={selectedTime}
            mode="time"
            display="default"
            onChange={(event, time) => {
              setShowTimePicker(false);
              if (time) setSelectedTime(time);
            }}
          />
        )}
      </View>

      {/* Duración */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Duración (horas)</Text>
        <View style={styles.durationButtons}>
          {['1', '2', '3', '4', '6', '8'].map((hours) => (
            <TouchableOpacity
              key={hours}
              style={[
                styles.durationButton,
                duration === hours && styles.durationButtonActive
              ]}
              onPress={() => setDuration(hours)}
            >
              <Text style={[
                styles.durationText,
                duration === hours && styles.durationTextActive
              ]}>
                {hours}h
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Modo Ecológico */}
      <TouchableOpacity 
        style={styles.ecoModeCard}
        onPress={() => setEcoMode(!ecoMode)}
      >
        <View style={styles.ecoModeContent}>
          <Ionicons name="leaf" size={24} color={ecoMode ? '#4CAF50' : '#999'} />
          <View style={styles.ecoModeText}>
            <Text style={styles.ecoModeTitle}>Modo Ecológico</Text>
            <Text style={styles.ecoModeDescription}>
              Te asignaremos el espacio más cercano a la entrada
            </Text>
          </View>
        </View>
        <View style={[styles.toggle, ecoMode && styles.toggleActive]}>
          <View style={[styles.toggleThumb, ecoMode && styles.toggleThumbActive]} />
        </View>
      </TouchableOpacity>

      {/* Resumen de Precio */}
      <View style={styles.priceCard}>
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Precio por hora:</Text>
          <Text style={styles.priceValue}>$25.00 MXN</Text>
        </View>
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Duración:</Text>
          <Text style={styles.priceValue}>{duration} horas</Text>
        </View>
        {ecoMode && (
          <View style={styles.priceRow}>
            <Text style={[styles.priceLabel, { color: '#4CAF50' }]}>Descuento ecológico:</Text>
            <Text style={[styles.priceValue, { color: '#4CAF50' }]}>-10%</Text>
          </View>
        )}
        <View style={styles.divider} />
        <View style={styles.priceRow}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalValue}>
            ${(25 * parseInt(duration) * (ecoMode ? 0.9 : 1)).toFixed(2)} MXN
          </Text>
        </View>
      </View>

      {/* Botón de Reservar */}
      <TouchableOpacity 
        style={styles.reserveButton}
        onPress={handleReservation}
      >
        <Ionicons name="checkmark-circle" size={24} color="#fff" />
        <Text style={styles.reserveButtonText}>Confirmar Reserva</Text>
      </TouchableOpacity>

      <View style={{ height: 20 }} />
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
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  vehicleTypes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  vehicleCard: {
    flex: 1,
    alignItems: 'center',
    padding: 15,
    marginHorizontal: 5,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  vehicleCardActive: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  vehicleLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  vehicleLabelActive: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  availableText: {
    fontSize: 10,
    color: '#999',
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f9f9f9',
  },
  input: {
    flex: 1,
    height: 50,
    marginLeft: 10,
    fontSize: 16,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    marginBottom: 10,
  },
  dateText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  durationButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  durationButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  durationButtonActive: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  durationText: {
    fontSize: 16,
    color: '#666',
  },
  durationTextActive: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  ecoModeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
    marginTop: 10,
  },
  ecoModeContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  ecoModeText: {
    flex: 1,
    marginLeft: 12,
  },
  ecoModeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  ecoModeDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#e0e0e0',
    padding: 2,
  },
  toggleActive: {
    backgroundColor: '#4CAF50',
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#fff',
  },
  toggleThumbActive: {
    transform: [{ translateX: 20 }],
  },
  priceCard: {
    backgroundColor: '#fff',
    padding: 20,
    marginTop: 10,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
  },
  priceValue: {
    fontSize: 14,
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  reserveButton: {
    flexDirection: 'row',
    backgroundColor: '#4CAF50',
    margin: 20,
    marginTop: 10,
    padding: 18,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  reserveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
