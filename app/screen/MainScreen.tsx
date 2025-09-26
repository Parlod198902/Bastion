import React, { useState } from "react";
import { Text } from "react-native";
import AppLayout from "../components/AppLayout";
import BottomTabs from "../components/BottomTabs";
import HomeScreen from "./HomeScreen";
import MapScreen from "./MapScreen";
import FamScreen from "./SmsScreen";

export default function MainScreen() {
  const [active, setActive] = useState("home");

  let title = "Welcome to Bastón";
  let content = <HomeScreen />;
  if (active === "locate") {
    title = "Localízame";
    content = <MapScreen />;
  } else if (active === "fam") {
    title = "Familia";
    content = <FamScreen />;
  }

  // DEBUG: muestra el tab activo en consola
  console.log("Active tab:", active);

  // PRUEBA: puedes usar esto para descartar errores en los hijos
  // let content = <Text>Pantalla Home</Text>;
  // if (active === "locate") content = <Text>Pantalla Mapa</Text>;
  // if (active === "fam") content = <Text>Pantalla SMS</Text>;

  return (
    <AppLayout title={title}>
      {content}
      <BottomTabs active={active} onTab={setActive} />
    </AppLayout>
  );
}