// Importación condicional de Bluetooth
let BluetoothSerial: any = null;
try {
  BluetoothSerial = require('react-native-bluetooth-serial-next');
} catch (error) {
  console.warn('react-native-bluetooth-serial-next no está disponible');
}

export async function listDevices() {
  if (!BluetoothSerial) {
    throw new Error("Bluetooth no disponible");
  }
  
  try {
    const devices = await BluetoothSerial.list();
    return devices || [];
  } catch (error) {
    console.error('Error listando dispositivos:', error);
    throw new Error("Error al listar dispositivos Bluetooth");
  }
}

export async function connectToBaston() {
  if (!BluetoothSerial) {
    throw new Error("Módulo Bluetooth no disponible");
  }

  try {
    // Verificar si Bluetooth está habilitado
    const isEnabled = await BluetoothSerial.isEnabled();
    if (!isEnabled) {
      throw new Error("Bluetooth está deshabilitado");
    }

    const devices = await BluetoothSerial.list();
    console.log('Dispositivos encontrados:', devices);
    
    // Buscar el bastón (nombre puede variar)
    const baston = devices.find((d: any) => 
      d.name && (
        d.name.includes("BASTIÓN") || 
        d.name.includes("BASTION") || 
        d.name.includes("HC-05") ||
        d.name.includes("HC-06")
      )
    );
    
    if (!baston) {
      throw new Error("Bastón no encontrado. Asegúrate de que esté emparejado.");
    }

    console.log('Conectando a:', baston.name);
    await BluetoothSerial.connect(baston.id);
    console.log('Conectado exitosamente');
    return true;
  } catch (error) {
    console.error('Error conectando al bastón:', error);
    throw error;
  }
}

export async function disconnectBaston() {
  if (!BluetoothSerial) {
    throw new Error("Módulo Bluetooth no disponible");
  }
  
  try {
    await BluetoothSerial.disconnect();
    console.log('Desconectado exitosamente');
  } catch (error) {
    console.error('Error desconectando:', error);
    throw error;
  }
}

export async function isBluetoothEnabled() {
  if (!BluetoothSerial) {
    return false;
  }
  
  try {
    return await BluetoothSerial.isEnabled();
  } catch (error) {
    console.error('Error verificando Bluetooth:', error);
    return false;
  }
}