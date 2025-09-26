import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Linking,
  Platform,
} from "react-native";
import Geolocation from "react-native-geolocation-service";
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { requestLocationAndSMSPermissions, requestBluetoothPermissions } from "../permissions";
import { connectToBaston } from "../services/bluetoothService";

type Familia = { id: number; name: string; role: string; age: number; phone: string };

function SmsScreen() {
  const [familia, setFamilia] = useState<Familia[]>([
    { id: 1, name: "Jade", role: "Mama", age: 10, phone: "9221626952" },
    { id: 2, name: "logan", role: "Adolescente", age: 15, phone: "9211178086" }
  ]);
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [conectando, setConectando] = useState(false);

  function handleAdd() {
    if (!name || !role || !age || !phone) {
      Alert.alert("Completa todos los campos", "Por favor llena todos los campos antes de agregar.");
      return;
    }
    const newFamily: Familia = {
      id: Date.now(),
      name: name.trim(),
      role: role.trim(),
      age: parseInt(age, 10) || 0,
      phone: phone.trim(),
    };
    setFamilia([...familia, newFamily]);
    setModalVisible(false);
    setName("");
    setRole("");
    setAge("");
    setPhone("");
  }

  async function handleAlert() {
    if (familia.length === 0) {
      Alert.alert("Sin contactos", "Agrega al menos un familiar para enviar alertas.");
      return;
    }

    try {
      setConectando(true);
      const btPerm = await requestBluetoothPermissions();
      const locPerm = await requestLocationAndSMSPermissions();
      
      if (!locPerm) {
        Alert.alert(
          "Permiso denegado",
          "Se requieren permisos de ubicación para enviar la alerta.",
          [
            { text: "Abrir Ajustes", onPress: () => Linking.openSettings() },
            { text: "OK" },
          ]
        );
        setConectando(false);
        return;
      }

      if (btPerm) {
        try {
          await connectToBaston();
        } catch (err) {
          console.warn("No se pudo conectar al bastón, continuando con SMS...");
        }
      }

      Geolocation.getCurrentPosition(
        (position) => {
          const googleLink = `https://maps.google.com/?q=${position.coords.latitude},${position.coords.longitude}`;
          const mensaje = `🚨 ALERTA BASTIÓN 🚨\nUbicación actual:\n${googleLink}`;
          sendSMSToFamily(mensaje);
          setConectando(false);
        },
        (error) => {
          console.error("Error obteniendo ubicación:", error);
          const mensaje = "🚨 ALERTA BASTIÓN 🚨\nNo se pudo obtener la ubicación actual.";
          sendSMSToFamily(mensaje);
          setConectando(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
      );
    } catch (error: any) {
      setConectando(false);
      Alert.alert("Error", error?.message || "No se pudo enviar la alerta.");
    }
  }

  function sendSMSToFamily(mensaje: string) {
    try {
      const phoneNumbers = familia.map(f => f.phone).join(',');
      const smsUrl =
        Platform.OS === "android"
          ? `sms:${phoneNumbers}?body=${encodeURIComponent(mensaje)}`
          : `sms:${phoneNumbers}&body=${encodeURIComponent(mensaje)}`;
      Linking.openURL(smsUrl)
        .then(() => {
          Alert.alert("¡Alerta preparada!", "Se ha abierto la aplicación de SMS con el mensaje.");
        })
        .catch((error) => {
          Alert.alert("Error", "No se pudo abrir la aplicación de SMS. ¿Hay SIM y app de mensajes?");
        });
    } catch (error: any) {
      Alert.alert("Error", error?.message || "No se pudo preparar el SMS.");
    }
  }

  function handleDelete(id: number) {
    Alert.alert(
      "Eliminar contacto",
      "¿Estás seguro de que quieres eliminar este contacto?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Eliminar", 
          style: "destructive",
          onPress: () => {
            setFamilia(familia.filter(f => f.id !== id));
          }
        }
      ]
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={[styles.alertButton, conectando && { opacity: 0.7 }]}
          onPress={handleAlert}
          disabled={conectando}
        >
          <MaterialIcons name="warning" size={24} color="#fff" />
          <Text style={styles.alertButtonText}>
            {conectando ? "Enviando..." : "Enviar alerta"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <MaterialCommunityIcons name="account-plus" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.title}>Familia ({familia.length})</Text>
      
      <FlatList
        data={familia}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.card}
            onLongPress={() => handleDelete(item.id)}
          >
            <View style={styles.avatar}>
              <MaterialIcons name="person" size={27} color="#7C3AED" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.role}>{item.role} · Edad: {item.age}</Text>
              <Text style={styles.phone}>{item.phone}</Text>
            </View>
            <TouchableOpacity 
              onPress={() => handleDelete(item.id)}
              style={styles.deleteButton}
            >
              <MaterialIcons name="delete" size={20} color="#ef4444" />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No hay familiares agregados.{"\n"}
            Toca el botón + para agregar contactos.
          </Text>
        }
        style={{ marginTop: 10 }}
        showsVerticalScrollIndicator={false}
      />

      <Modal 
        visible={modalVisible} 
        transparent 
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nuevo Familiar</Text>
            <TextInput
              style={styles.input}
              placeholder="Nombre (ej. Juan Pérez)"
              value={name}
              onChangeText={setName}
              maxLength={50}
            />
            <TextInput
              style={styles.input}
              placeholder="Rol (ej. Mamá, Papá, Hijo/a)"
              value={role}
              onChangeText={setRole}
              maxLength={30}
            />
            <TextInput
              style={styles.input}
              placeholder="Edad (ej. 15)"
              value={age}
              onChangeText={setAge}
              keyboardType="number-pad"
              maxLength={3}
            />
            <TextInput
              style={styles.input}
              placeholder="Teléfono (ej. 5551234567)"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              maxLength={15}
            />
            <View style={styles.modalButtonRow}>
              <TouchableOpacity style={styles.modalBtn} onPress={handleAdd}>
                <Text style={styles.modalBtnText}>Agregar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalBtnCancel} 
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalBtnCancelText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#fff", 
    paddingHorizontal: 14, 
    paddingTop: 15 
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  alertButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#7C3AED",
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 12,
    elevation: 3,
    flex: 1,
    marginRight: 10,
    justifyContent: 'center',
  },
  alertButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
    marginLeft: 7,
  },
  addButton: {
    backgroundColor: "#7C3AED",
    borderRadius: 24,
    padding: 12,
    elevation: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#7C3AED",
    textAlign: "left",
    marginBottom: 12,
    marginTop: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#EFE6FB",
    elevation: 1,
  },
  avatar: {
    backgroundColor: "#EFE6FB",
    borderRadius: 24,
    padding: 7,
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { 
    fontSize: 18, 
    fontWeight: "600", 
    color: "#7C3AED" 
  },
  role: { 
    fontSize: 14, 
    color: "#6B7280", 
    marginTop: 2 
  },
  phone: { 
    fontSize: 14, 
    color: "#7C3AED", 
    marginTop: 2,
    fontFamily: 'monospace'
  },
  deleteButton: {
    padding: 8,
  },
  emptyText: { 
    textAlign: "center", 
    color: "#AAA", 
    marginTop: 40,
    fontSize: 16,
    lineHeight: 24
  },
  modalBg: { 
    flex: 1, 
    backgroundColor: "rgba(0,0,0,0.5)", 
    justifyContent: "center", 
    alignItems: "center" 
  },
  modalContent: { 
    backgroundColor: "#fff", 
    borderRadius: 14, 
    padding: 22, 
    width: '90%',
    maxWidth: 400,
    elevation: 5
  },
  modalTitle: { 
    fontSize: 20, 
    fontWeight: "bold", 
    color: "#7C3AED", 
    marginBottom: 16,
    textAlign: 'center'
  },
  input: { 
    borderWidth: 1, 
    borderColor: "#EFE6FB", 
    borderRadius: 8, 
    padding: 12, 
    marginBottom: 12, 
    fontSize: 16,
    backgroundColor: '#fafafa'
  },
  modalButtonRow: {
    flexDirection: "row", 
    justifyContent: "flex-end", 
    marginTop: 8
  },
  modalBtn: { 
    backgroundColor: "#7C3AED", 
    padding: 12, 
    borderRadius: 8, 
    marginRight: 8,
    minWidth: 80,
    alignItems: 'center'
  },
  modalBtnText: {
    color: "#fff", 
    fontWeight: "bold"
  },
  modalBtnCancel: { 
    backgroundColor: "#EFE6FB", 
    padding: 12, 
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center'
  },
  modalBtnCancelText: {
    color: "#7C3AED", 
    fontWeight: "bold"
  },
});

export default SmsScreen;