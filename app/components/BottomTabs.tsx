import Entypo from "react-native-vector-icons/Entypo";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Props = {
  active: string;
  onTab: (tab: string) => void;
};

export default function BottomTabs({ active, onTab }: Props) {
  return (
    <View style={styles.tabs}>
      <TouchableOpacity
        style={[styles.tab, active === "home" && styles.activeTab]}
        onPress={() => onTab("home")}
      >
        <MaterialIcons name="home-filled" size={28} color={active === "home" ? "#7C3AED" : "#6B7280"} />
        <Text style={[styles.text, active === "home" && styles.activeText]}>Home</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.tab, active === "locate" && styles.activeTab]}
        onPress={() => onTab("locate")}
      >
        <Entypo name="map" size={28} color={active === "locate" ? "#7C3AED" : "#6B7280"} />
        <Text style={[styles.text, active === "locate" && styles.activeText]}>Locate</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.tab, active === "fam" && styles.activeTab]}
        onPress={() => onTab("fam")}
      >
        <MaterialIcons name="groups" size={28} color={active === "fam" ? "#7C3AED" : "#6B7280"} />
        <Text style={[styles.text, active === "fam" && styles.activeText]}>Fam</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    backgroundColor: "#faf6ff",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
  },
  activeTab: {
    backgroundColor: "#EFE6FB",
    borderTopWidth: 2,
    borderTopColor: "#7C3AED",
  },
  text: { fontSize: 14, color: "#6B7280" },
  activeText: { color: "#7C3AED", fontWeight: "bold" },
});