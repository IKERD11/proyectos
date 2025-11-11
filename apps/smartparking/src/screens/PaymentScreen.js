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

export default function PaymentScreen({ route, navigation }) {
  const reservation = route?.params?.reservation;
  const [selectedMethod, setSelectedMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');

  const paymentMethods = [
    { id: 'card', label: 'Tarjeta de Crédito/Débito', icon: 'card' },
    { id: 'paypal', label: 'PayPal', icon: 'logo-paypal' },
    { id: 'apple', label: 'Apple Pay', icon: 'logo-apple' },
    { id: 'google', label: 'Google Pay', icon: 'logo-google' },
    { id: 'oxxo', label: 'OXXO', icon: 'storefront' },
  ];

  const savedCards = [
    { id: 1, last4: '4242', brand: 'Visa', expiry: '12/25' },
    { id: 2, last4: '5555', brand: 'Mastercard', expiry: '06/24' },
  ];

  const handlePayment = () => {
    if (selectedMethod === 'card' && !cardNumber) {
      Alert.alert('Error', 'Por favor completa los datos de la tarjeta');
      return;
    }

    Alert.alert(
      'Pago Exitoso',
      `Se ha procesado tu pago de $${calculateTotal()} MXN`,
      [
        {
          text: 'Ver Recibo',
          onPress: () => {
            // Generar QR de la reserva
            navigation.navigate('Inicio');
          },
        },
      ]
    );
  };

  const calculateTotal = () => {
    if (reservation) {
      const basePrice = 25 * parseInt(reservation.duration);
      return (basePrice * (reservation.ecoMode ? 0.9 : 1)).toFixed(2);
    }
    return '50.00';
  };

  return (
    <ScrollView style={styles.container}>
      {/* Resumen de Pago */}
      {reservation && (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Resumen de Reserva</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Espacio:</Text>
            <Text style={styles.summaryValue}>{reservation.spaceNumber}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Duración:</Text>
            <Text style={styles.summaryValue}>{reservation.duration} horas</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Fecha:</Text>
            <Text style={styles.summaryValue}>
              {reservation.date.toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total a Pagar:</Text>
            <Text style={styles.totalValue}>${calculateTotal()} MXN</Text>
          </View>
        </View>
      )}

      {/* Métodos de Pago */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Método de Pago</Text>
        {paymentMethods.map((method) => (
          <TouchableOpacity
            key={method.id}
            style={[
              styles.methodCard,
              selectedMethod === method.id && styles.methodCardActive,
            ]}
            onPress={() => setSelectedMethod(method.id)}
          >
            <View style={styles.methodIcon}>
              <Ionicons
                name={method.icon}
                size={24}
                color={selectedMethod === method.id ? '#4CAF50' : '#666'}
              />
            </View>
            <Text
              style={[
                styles.methodLabel,
                selectedMethod === method.id && styles.methodLabelActive,
              ]}
            >
              {method.label}
            </Text>
            {selectedMethod === method.id && (
              <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Tarjetas Guardadas */}
      {selectedMethod === 'card' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tarjetas Guardadas</Text>
          {savedCards.map((card) => (
            <TouchableOpacity key={card.id} style={styles.savedCard}>
              <View style={styles.cardIcon}>
                <Ionicons name="card" size={24} color="#4CAF50" />
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.cardBrand}>{card.brand}</Text>
                <Text style={styles.cardNumber}>•••• {card.last4}</Text>
              </View>
              <Text style={styles.cardExpiry}>Exp. {card.expiry}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Formulario de Nueva Tarjeta */}
      {selectedMethod === 'card' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nueva Tarjeta</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Número de Tarjeta</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="card" size={20} color="#666" />
              <TextInput
                style={styles.input}
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChangeText={setCardNumber}
                keyboardType="numeric"
                maxLength={19}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Nombre en la Tarjeta</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person" size={20} color="#666" />
              <TextInput
                style={styles.input}
                placeholder="JUAN PÉREZ"
                value={cardName}
                onChangeText={setCardName}
                autoCapitalize="characters"
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
              <Text style={styles.inputLabel}>Fecha de Expiración</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="calendar" size={20} color="#666" />
                <TextInput
                  style={styles.input}
                  placeholder="MM/AA"
                  value={expiryDate}
                  onChangeText={setExpiryDate}
                  keyboardType="numeric"
                  maxLength={5}
                />
              </View>
            </View>

            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.inputLabel}>CVV</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed" size={20} color="#666" />
                <TextInput
                  style={styles.input}
                  placeholder="123"
                  value={cvv}
                  onChangeText={setCvv}
                  keyboardType="numeric"
                  maxLength={4}
                  secureTextEntry
                />
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Información de Seguridad */}
      <View style={styles.securityInfo}>
        <Ionicons name="shield-checkmark" size={24} color="#4CAF50" />
        <View style={styles.securityText}>
          <Text style={styles.securityTitle}>Pago 100% Seguro</Text>
          <Text style={styles.securitySubtitle}>
            Tus datos están protegidos con encriptación SSL
          </Text>
        </View>
      </View>

      {/* Botón de Pagar */}
      <TouchableOpacity style={styles.payButton} onPress={handlePayment}>
        <Ionicons name="lock-closed" size={24} color="#fff" />
        <Text style={styles.payButtonText}>
          Pagar ${calculateTotal()} MXN
        </Text>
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
  summaryCard: {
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
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 15,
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
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    marginBottom: 10,
  },
  methodCardActive: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  methodIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  methodLabel: {
    flex: 1,
    fontSize: 16,
    color: '#666',
  },
  methodLabelActive: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  savedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    marginBottom: 10,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  cardInfo: {
    flex: 1,
  },
  cardBrand: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  cardNumber: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  cardExpiry: {
    fontSize: 12,
    color: '#999',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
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
  row: {
    flexDirection: 'row',
  },
  securityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    margin: 20,
    marginTop: 0,
    padding: 15,
    borderRadius: 10,
  },
  securityText: {
    flex: 1,
    marginLeft: 15,
  },
  securityTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  securitySubtitle: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 4,
  },
  payButton: {
    flexDirection: 'row',
    backgroundColor: '#4CAF50',
    margin: 20,
    marginTop: 0,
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
  payButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
