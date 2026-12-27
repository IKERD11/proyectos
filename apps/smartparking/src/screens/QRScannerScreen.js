import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
// Import actualizado: en expo-camera v17 los enums (FlashMode, CameraType) se exportan directamente
import { Camera, FlashMode } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';

export default function QRScannerScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const handleBarCodeScanned = ({ type, data }) => {
    setScanned(true);
    
    // Validar formato del código QR
    if (data.startsWith('PARK-')) {
      const parts = data.split('-');
      const spaceNumber = parts[1];
      
      Alert.alert(
        'QR Escaneado',
        `Acceso al espacio ${spaceNumber} autorizado`,
        [
          {
            text: 'Navegar',
            onPress: () => {
              navigation.replace('Navigation', { spaceNumber });
            },
          },
          {
            text: 'Aceptar',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } else {
      Alert.alert('Error', 'Código QR inválido', [
        { text: 'Escanear de nuevo', onPress: () => setScanned(false) },
      ]);
    }
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text>Solicitando permiso de cámara...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Ionicons name="camera-off" size={64} color="#999" />
        <Text style={styles.noPermissionText}>
          No hay acceso a la cámara
        </Text>
        <Text style={styles.noPermissionSubtext}>
          Por favor habilita los permisos de cámara en la configuración
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        style={styles.camera}
        onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
        // Uso de FlashMode directo porque Camera.Constants puede ser undefined en SDK recientes
        flashMode={torchOn ? FlashMode.torch : FlashMode.off}
      >
        <View style={styles.overlay}>
          {/* Marco de escaneo */}
          <View style={styles.scanFrame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
            
            {!scanned && (
              <View style={styles.scanLine}>
                <View style={styles.animatedLine} />
              </View>
            )}
          </View>

          {/* Instrucciones */}
          <View style={styles.instructionsContainer}>
            <Text style={styles.instructionsTitle}>
              Escanea el código QR
            </Text>
            <Text style={styles.instructionsText}>
              Coloca el código dentro del marco para escanearlo
            </Text>
          </View>

          {/* Botones de control */}
          <View style={styles.controls}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setTorchOn(!torchOn)}
            >
              <Ionicons 
                name={torchOn ? "flash" : "flash-off"} 
                size={28} 
                color="#fff" 
              />
              <Text style={styles.controlText}>Linterna</Text>
            </TouchableOpacity>

            {scanned && (
              <TouchableOpacity
                style={[styles.controlButton, styles.scanAgainButton]}
                onPress={() => setScanned(false)}
              >
                <Ionicons name="refresh" size={28} color="#fff" />
                <Text style={styles.controlText}>Escanear de nuevo</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Camera>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  camera: {
    flex: 1,
    width: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scanFrame: {
    width: 250,
    height: 250,
    alignSelf: 'center',
    marginTop: 100,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#4CAF50',
    borderWidth: 4,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  scanLine: {
    width: '100%',
    height: 2,
    backgroundColor: '#4CAF50',
    position: 'absolute',
    top: '50%',
  },
  animatedLine: {
    width: '100%',
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  instructionsContainer: {
    alignItems: 'center',
    marginTop: 40,
    paddingHorizontal: 40,
  },
  instructionsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  instructionsText: {
    fontSize: 14,
    color: '#fff',
    textAlign: 'center',
    marginTop: 10,
    opacity: 0.8,
  },
  controls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  controlButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 12,
  },
  scanAgainButton: {
    backgroundColor: '#4CAF50',
  },
  controlText: {
    color: '#fff',
    marginTop: 5,
    fontSize: 12,
  },
  noPermissionText: {
    fontSize: 18,
    color: '#999',
    marginTop: 20,
    textAlign: 'center',
  },
  noPermissionSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 10,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
