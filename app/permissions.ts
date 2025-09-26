import { PermissionsAndroid, Platform } from 'react-native';

export async function requestLocationAndSMSPermissions(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;

  try {
    const locationGranted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Permiso de ubicación',
        message: 'Necesitamos tu ubicación para enlazar y mostrarla.',
        buttonPositive: 'Aceptar',
      }
    );
    const smsGranted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.SEND_SMS,
      {
        title: 'Permiso de SMS',
        message: 'Necesitamos permiso para enviar alertas por SMS',
        buttonPositive: 'Aceptar',
      }
    );
    return (
      locationGranted === PermissionsAndroid.RESULTS.GRANTED &&
      smsGranted === PermissionsAndroid.RESULTS.GRANTED
    );
  } catch (err) {
    return false;
  }
}

export async function requestBluetoothPermissions(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;

  try {
    const connect = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      {
        title: 'Permiso Bluetooth',
        message: 'Se requiere permiso para conectar al bastón',
        buttonPositive: 'Aceptar',
      }
    );
    const scan = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
      {
        title: 'Permiso Bluetooth',
        message: 'Se requiere permiso para escanear dispositivos Bluetooth',
        buttonPositive: 'Aceptar',
      }
    );
    return connect === PermissionsAndroid.RESULTS.GRANTED && scan === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    return false;
  }
}