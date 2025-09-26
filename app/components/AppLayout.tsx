import React from "react";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  title?: string;
  children: React.ReactNode;
};

export default function AppLayout({ title, children }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.appbar}>
        <Text style={styles.appbarTitle}>{title || "Bastión"}</Text>
      </View>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  appbar: {
    backgroundColor: "#7C3AED",
    paddingTop: 38,
    paddingBottom: 18,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  appbarTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    fontFamily: "System",
  },
  content: { flex: 1 },
});