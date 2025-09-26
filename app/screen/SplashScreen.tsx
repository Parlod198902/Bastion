import React, { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, View, Dimensions } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { StackActions } from "@react-navigation/native";

const { width } = Dimensions.get("window");
const isTablet = width >= 700;

export default function SplashScreen() {
  const navigation = useNavigation();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.dispatch(StackActions.replace("Main"));
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigation]);

  const stylesUsed = isTablet ? stylesTablet : styles;

  return (
    <View style={stylesUsed.container}>
      <Text style={stylesUsed.title}>Bastión</Text>
      <ActivityIndicator size="large" color="#7C3AED" style={stylesUsed.loader} />
      <Text style={stylesUsed.subtitle}>Cargando...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  title: { fontSize: 32, fontWeight: "bold", color: "#7C3AED", marginBottom: 20 },
  loader: { marginVertical: 20 },
  subtitle: { fontSize: 16, color: "#666", marginTop: 10 },
});

const stylesTablet = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  title: { fontSize: 68, fontWeight: "bold", color: "#7C3AED", marginBottom: 42 },
  loader: { marginVertical: 32 },
  subtitle: { fontSize: 32, color: "#666", marginTop: 24 },
});