import React from "react";
import { StyleSheet, Text, View } from "react-native";

export function ZoneDetailScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Zone Detail</Text>
      <Text>7-day moisture trend and recent watering events are shown here.</Text>
      <Text>Sensor health badge: OK</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f4f7f2", gap: 8 },
  title: { fontSize: 22, fontWeight: "700" },
});
