import React, { useEffect, useState } from "react";
import { 
  ActivityIndicator, 
  Alert, 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  View, 
  Linking 
} from "react-native";
import Geolocation from "react-native-geolocation-service";
import Entypo from 'react-native-vector-icons/Entypo';
import { requestLocationAndSMSPermissions } from "../permissions";
import MapView, { UrlTile, Marker } from "react-native-maps";

const PRIMARY = "#7C3AED";

function MapScreen() {
  const [region, setRegion] = useState<{
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      getLocationAndSetRegion();
    } catch (error: any) {
      Alert.alert(
        "Error",
        error?.message || "Ocurrió un error al cargar el mapa."
      );
      setDefaultRegion();
    }
  }, []);

  async function getLocationAndSetRegion() {
    try {
      setLoading(true);
      const hasPerm = await requestLocationAndSMSPermissions();
      if (!hasPerm) {
        Alert.alert(
          "Permiso de ubicación denegado",
          "Activa la ubicación en ajustes.",
          [
            { text: "Abrir Ajustes", onPress: () => Linking.openSettings() },
            { text: "OK" },
          ]
        );
        setDefaultRegion();
        return;
      }
      Geolocation.getCurrentPosition(
        (location) => {
          setRegion({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          });
          setLoading(false);
        },
        (error) => {
          Alert.alert(
            "Error de ubicación",
            "No se pudo obtener la ubicación actual."
          );
          setDefaultRegion();
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    } catch (error: any) {
      Alert.alert(
        "Error",
        error?.message || "No se pudo obtener la ubicación."
      );
      setDefaultRegion();
    }
  }

  function setDefaultRegion() {
    setRegion({
      latitude: 19.4326,
      longitude: -99.1332,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    });
    setLoading(false);
  }

  try {
    if (loading || !region) {
      return (
        <View style={styles.mapContainer}>
          <ActivityIndicator size="large" color={PRIMARY} />
          <Text style={styles.loadingText}>Obteniendo ubicación...</Text>
        </View>
      );
    }

    return (
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          region={region}
          showsUserLocation={true}
          showsMyLocationButton={false}
        >
          <UrlTile urlTemplate="https://c.tile.openstreetmap.org/{z}/{x}/{y}.png" maximumZ={19} />
          <Marker coordinate={{ latitude: region.latitude, longitude: region.longitude }} title="Aquí estás" pinColor={PRIMARY} />
        </MapView>
        <TouchableOpacity style={styles.centerButton} onPress={getLocationAndSetRegion}>
          <Entypo name="location-pin" size={26} color="#fff" />
          <Text style={styles.centerButtonText}>Localizarme</Text>
        </TouchableOpacity>
      </View>
    );
  } catch (error: any) {
    return (
      <View style={styles.mapContainer}>
        <Text style={styles.loadingText}>Error al renderizar el mapa: {error?.message}</Text>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  mapContainer: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#fff", position: "relative" },
  map: { width: "100%", height: "100%" },
  loadingText: { marginTop: 10, fontSize: 16, color: PRIMARY },
  centerButton: { position: "absolute", bottom: 24, left: 24, flexDirection: "row", alignItems: "center", backgroundColor: PRIMARY, borderRadius: 24, paddingVertical: 12, paddingHorizontal: 20, elevation: 4, zIndex: 10 },
  centerButtonText: { color: "#fff", fontWeight: "bold", fontSize: 16, marginLeft: 8 },
});

export default MapScreen;