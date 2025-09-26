import SendIntentAndroid from "react-native-send-intent";
import Geolocation from "react-native-geolocation-service";
import { PermissionsAndroid } from "react-native";

export async function sendAlertSMS(phone: string, ownerName: string) {
  const locationPermission = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
  );
  if (locationPermission !== PermissionsAndroid.RESULTS.GRANTED) {
    throw new Error("Permiso de ubicación denegado");
  }

  return new Promise<void>((resolve, reject) => {
    Geolocation.getCurrentPosition(
      (location) => {
        const { latitude, longitude } = location.coords;
        const message = `ALERTA! ${ownerName} puede estar en riesgo. Ubicación actual:\nhttps://maps.google.com/?q=${latitude},${longitude}`;
        SendIntentAndroid.sendSms(phone, message);
        resolve();
      },
      (error) => {
        reject(error);
      },
      { enableHighAccuracy: true }
    );
  });
}