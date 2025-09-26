import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import Geolocation from "react-native-geolocation-service";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {
  requestBluetoothPermissions,
  requestLocationAndSMSPermissions,
} from "../permissions";
import { connectToBaston } from "../services/bluetoothService";

const PRIMARY = "#7C3AED";
const LIGHT = "#EFE6FB";
const WHITE = "#fff";

function HomeScreen() {
  const bastonModelo = "Bastón 1";
  const bateria = "80%";

  const [conectado, setConectado] = useState(false);
  const [enlazando, setEnlazando] = useState(false);
  const [latitude, setLatitude] = useState<string>("");
  const [longitude, setLongitude] = useState<string>("");

  const pulseAnim = useRef(new Animated.Value(1)).current;

  function startPulse() {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.25,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }

  function stopPulse() {
    pulseAnim.stopAnimation();
    pulseAnim.setValue(1);
  }

  async function handleEnlazar() {
    setEnlazando(true);
    startPulse();

    const btPerm = await requestBluetoothPermissions();
    const locPerm = await requestLocationAndSMSPermissions();
    if (!btPerm || !locPerm) {
      Alert.alert(
        "Permiso denegado",
        "Activa Bluetooth y ubicación en ajustes.",
        [{ text: "OK" }]
      );
      setEnlazando(false);
      stopPulse();
      return;
    }

    try {
      await connectToBaston();
      setConectado(true);

      Geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude.toFixed(6));
          setLongitude(pos.coords.longitude.toFixed(6));
        },
        (err) => {
          setLatitude("Permiso denegado");
          setLongitude("Permiso denegado");
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
          forceRequestLocation: true,
          showLocationDialog: true,
        }
      );
    } catch (err: any) {
      setConectado(false);
      setLatitude("");
      setLongitude("");
      Alert.alert(
        "Error al conectar",
        err.message || "No se pudo conectar al bastón por Bluetooth."
      );
    }
    setEnlazando(false);
    stopPulse();
  }

  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/baston.png")}
        style={styles.bastonImg}
        resizeMode="contain"
      />
      <Text style={styles.bastonName}>{bastonModelo}</Text>
      <View style={styles.dataRow}>
        <MaterialIcons name="battery-full" size={19} color={PRIMARY} />
        <Text style={styles.bateriaText}>{bateria}</Text>
      </View>
      <Text style={[styles.estadoText, conectado ? styles.connected : styles.notConnected]}>
        Estado: {conectado ? "Conectado" : "No conectado"}
      </Text>
      <View style={styles.grid}>
        <View style={styles.dataBox}>
          <Text style={styles.dataLabel}>Latitud</Text>
          <Text style={styles.dataValue}>{latitude || "—"}</Text>
        </View>
        <View style={styles.dataBox}>
          <Text style={styles.dataLabel}>Longitud</Text>
          <Text style={styles.dataValue}>{longitude || "—"}</Text>
        </View>
      </View>
      <View style={styles.circleWrap}>
        <Animated.View
          style={[
            styles.pulseEffect,
            {
              transform: [{ scale: pulseAnim }],
              opacity: enlazando ? 0.5 : 0,
            },
          ]}
        />
        <TouchableOpacity
          style={[
            styles.enlazarCircle,
            enlazando && styles.enlazandoCircle,
            conectado && styles.connectedCircle,
          ]}
          onPress={handleEnlazar}
          disabled={enlazando}
          activeOpacity={0.85}
        >
          {enlazando ? (
            <ActivityIndicator color={WHITE} size="large" />
          ) : (
            <MaterialIcons name="bluetooth" size={42} color={WHITE} />
          )}
        </TouchableOpacity>
      </View>
      <Text style={styles.circleText}>
        {enlazando
          ? "Enlazando..."
          : conectado
            ? "Bastón enlazado"
            : "Enlazar Bastón"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#fff", 
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 26,
  },
  bastonImg: {
    width: 120,
    height: 180,
    marginTop: 8,
    marginBottom: 10,
  },
  bastonName: {
    fontSize: 20,
    fontWeight: "bold",
    color: PRIMARY,
    marginBottom: 2,
    textAlign: "center"
  },
  dataRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    justifyContent: "center"
  },
  bateriaText: {
    fontSize: 16,
    color: PRIMARY,
    fontWeight: "bold",
    marginLeft: 6,
  },
  estadoText: {
    fontSize: 16,
    marginBottom: 15,
    textAlign: "center",
    fontWeight: "bold",
    fontFamily: "System"
  },
  notConnected: {
    color: "#ef4444",
  },
  connected: {
    color: "#22c55e",
  },
  grid: {
    flexDirection: "row",
    justifyContent: "center",
    width: "94%",
    marginTop: 0,
    gap: 18,
    marginBottom: 32,
  },
  dataBox: {
    backgroundColor: LIGHT,
    borderRadius: 18,
    width: 120,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 8,
    marginBottom: 12,
    shadowColor: PRIMARY,
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  dataLabel: {
    color: PRIMARY,
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    fontFamily: "System"
  },
  dataValue: {
    color: PRIMARY,
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 6,
    textAlign: "center",
    fontFamily: "System"
  },
  circleWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 30,
    marginBottom: 0,
    width: 120,
    height: 120,
    position: "relative",
  },
  pulseEffect: {
    position: "absolute",
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: 70,
    borderWidth: 4,
    borderColor: PRIMARY,
    backgroundColor: "rgba(124,58,237,0.11)",
    zIndex: 0,
  },
  enlazarCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: PRIMARY,
    borderWidth: 2.2,
    borderColor: WHITE,
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
    top: 15,
    left: 15,
    zIndex: 1,
    shadowColor: PRIMARY,
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 6,
  },
  enlazandoCircle: {
    borderColor: PRIMARY,
    opacity: 0.93,
  },
  connectedCircle: {
    borderColor: "#22c55e",
    backgroundColor: "#22c55e",
  },
  circleText: {
    fontSize: 18,
    color: PRIMARY,
    fontWeight: "bold",
    textAlign: "center",
    fontFamily: "System",
    marginTop: 24,
    marginBottom: 16,
  },
});

export default HomeScreen;