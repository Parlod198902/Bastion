import React from "react";
import { StyleSheet, Text, View } from "react-native";
export default function BluetoothScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Aquí podrás conectar el módulo HC-05 🔵</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  text: { fontSize: 20, fontWeight: "bold" },
});