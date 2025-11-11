import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Slider,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SettingsScreen({ navigation }) {
  const [settings, setSettings] = useState({
    highContrast: false,
    largeText: false,
    screenReader: false,
    voiceAssistant: true,
    hapticFeedback: true,
    autoNightMode: false,
    notifications: true,
    locationAlways: false,
    saveData: false,
    language: 'es',
    textSize: 16,
  });

  const languages = [
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'pt', name: 'Português', flag: '🇧🇷' },
  ];

  const updateSetting = (key, value) => {
    setSettings({ ...settings, [key]: value });
  };

  const handleResetSettings = () => {
    Alert.alert(
      'Restablecer Configuración',
      '¿Estás seguro de que deseas restablecer todas las configuraciones?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restablecer',
          style: 'destructive',
          onPress: () => {
            setSettings({
              highContrast: false,
              largeText: false,
              screenReader: false,
              voiceAssistant: true,
              hapticFeedback: true,
              autoNightMode: false,
              notifications: true,
              locationAlways: false,
              saveData: false,
              language: 'es',
              textSize: 16,
            });
            Alert.alert('Listo', 'Configuración restablecida');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Accesibilidad */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="accessibility" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Accesibilidad</Text>
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Alto Contraste</Text>
            <Text style={styles.settingDescription}>
              Mejora la visibilidad con colores de alto contraste
            </Text>
          </View>
          <Switch
            value={settings.highContrast}
            onValueChange={(value) => updateSetting('highContrast', value)}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Texto Grande</Text>
            <Text style={styles.settingDescription}>
              Aumenta el tamaño del texto en toda la app
            </Text>
          </View>
          <Switch
            value={settings.largeText}
            onValueChange={(value) => updateSetting('largeText', value)}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Lector de Pantalla</Text>
            <Text style={styles.settingDescription}>
              Compatible con TalkBack y VoiceOver
            </Text>
          </View>
          <Switch
            value={settings.screenReader}
            onValueChange={(value) => updateSetting('screenReader', value)}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
          />
        </View>

        <View style={styles.sliderContainer}>
          <Text style={styles.settingTitle}>Tamaño de Texto</Text>
          <View style={styles.sliderRow}>
            <Ionicons name="text" size={16} color="#666" />
            <Slider
              style={styles.slider}
              minimumValue={12}
              maximumValue={24}
              step={2}
              value={settings.textSize}
              onValueChange={(value) => updateSetting('textSize', value)}
              minimumTrackTintColor="#4CAF50"
              maximumTrackTintColor="#d3d3d3"
            />
            <Ionicons name="text" size={24} color="#666" />
          </View>
          <Text style={styles.sliderValue}>{settings.textSize}pt</Text>
        </View>
      </View>

      {/* Asistencia de Voz */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="volume-high" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Asistencia de Voz</Text>
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Asistente de Voz</Text>
            <Text style={styles.settingDescription}>
              Recibe instrucciones por voz durante la navegación
            </Text>
          </View>
          <Switch
            value={settings.voiceAssistant}
            onValueChange={(value) => updateSetting('voiceAssistant', value)}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Retroalimentación Háptica</Text>
            <Text style={styles.settingDescription}>
              Vibración al tocar botones y notificaciones
            </Text>
          </View>
          <Switch
            value={settings.hapticFeedback}
            onValueChange={(value) => updateSetting('hapticFeedback', value)}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
          />
        </View>
      </View>

      {/* Idioma */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="language" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Idioma</Text>
        </View>

        {languages.map((lang) => (
          <TouchableOpacity
            key={lang.code}
            style={[
              styles.languageItem,
              settings.language === lang.code && styles.languageItemActive,
            ]}
            onPress={() => updateSetting('language', lang.code)}
          >
            <Text style={styles.languageFlag}>{lang.flag}</Text>
            <Text style={styles.languageName}>{lang.name}</Text>
            {settings.language === lang.code && (
              <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Apariencia */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="color-palette" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Apariencia</Text>
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Modo Nocturno Automático</Text>
            <Text style={styles.settingDescription}>
              Cambiar al modo oscuro por la noche
            </Text>
          </View>
          <Switch
            value={settings.autoNightMode}
            onValueChange={(value) => updateSetting('autoNightMode', value)}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
          />
        </View>
      </View>

      {/* Privacidad */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="shield-checkmark" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Privacidad y Datos</Text>
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Notificaciones</Text>
            <Text style={styles.settingDescription}>
              Recibir alertas sobre reservas y ocupación
            </Text>
          </View>
          <Switch
            value={settings.notifications}
            onValueChange={(value) => updateSetting('notifications', value)}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Ubicación Siempre</Text>
            <Text style={styles.settingDescription}>
              Permitir acceso a ubicación en segundo plano
            </Text>
          </View>
          <Switch
            value={settings.locationAlways}
            onValueChange={(value) => updateSetting('locationAlways', value)}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Ahorro de Datos</Text>
            <Text style={styles.settingDescription}>
              Reducir el uso de datos móviles
            </Text>
          </View>
          <Switch
            value={settings.saveData}
            onValueChange={(value) => updateSetting('saveData', value)}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
          />
        </View>

        <TouchableOpacity style={styles.privacyButton}>
          <Ionicons name="document-text" size={20} color="#4CAF50" />
          <Text style={styles.privacyButtonText}>Política de Privacidad</Text>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.privacyButton}>
          <Ionicons name="document-text" size={20} color="#4CAF50" />
          <Text style={styles.privacyButtonText}>Términos de Servicio</Text>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      </View>

      {/* Información */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="information-circle" size={24} color="#4CAF50" />
          <Text style={styles.sectionTitle}>Información</Text>
        </View>

        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Versión</Text>
          <Text style={styles.infoValue}>1.0.0</Text>
        </View>

        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Build</Text>
          <Text style={styles.infoValue}>2025.11.10</Text>
        </View>

        <TouchableOpacity style={styles.linkButton}>
          <Ionicons name="help-circle" size={20} color="#4CAF50" />
          <Text style={styles.linkButtonText}>Centro de Ayuda</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.linkButton}>
          <Ionicons name="chatbubbles" size={20} color="#4CAF50" />
          <Text style={styles.linkButtonText}>Contactar Soporte</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.linkButton}>
          <Ionicons name="star" size={20} color="#4CAF50" />
          <Text style={styles.linkButtonText}>Calificar la App</Text>
        </TouchableOpacity>
      </View>

      {/* Restablecer */}
      <TouchableOpacity
        style={styles.resetButton}
        onPress={handleResetSettings}
      >
        <Ionicons name="refresh" size={20} color="#F44336" />
        <Text style={styles.resetButtonText}>Restablecer Configuración</Text>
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
  section: {
    backgroundColor: '#fff',
    marginBottom: 10,
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingInfo: {
    flex: 1,
    marginRight: 15,
  },
  settingTitle: {
    fontSize: 16,
    color: '#333',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    color: '#666',
  },
  sliderContainer: {
    paddingVertical: 15,
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  slider: {
    flex: 1,
    marginHorizontal: 15,
  },
  sliderValue: {
    fontSize: 14,
    color: '#4CAF50',
    textAlign: 'center',
    marginTop: 5,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: '#f9f9f9',
  },
  languageItemActive: {
    backgroundColor: '#E8F5E9',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  languageFlag: {
    fontSize: 24,
    marginRight: 15,
  },
  languageName: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  privacyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  privacyButtonText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 16,
    color: '#666',
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  linkButtonText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  resetButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    margin: 20,
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F44336',
  },
  resetButtonText: {
    color: '#F44336',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
