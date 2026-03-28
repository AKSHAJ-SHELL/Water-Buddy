import React, { useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

import { Reading, getLatestReadings } from "../../lib/api";

export function HomeDashboardScreen() {
  const [readings, setReadings] = useState<Reading[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  async function refresh() {
    setRefreshing(true);
    try {
      setReadings(await getLatestReadings());
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>Live Moisture By Zone</Text>
      {readings.map((reading) => (
        <View key={reading.sensor_id} style={styles.card}>
          <Text style={styles.zone}>{reading.zone_label}</Text>
          <Text>Moisture: {reading.moisture_pct.toFixed(1)}%</Text>
          <Text>Battery: {reading.battery_pct}%</Text>
          <Text>Quality: {reading.quality_flag}</Text>
        </View>
      ))}
      {readings.length === 0 ? <Text>No sensor data yet.</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f7f2" },
  content: { padding: 16, gap: 10 },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 8 },
  card: { backgroundColor: "white", borderRadius: 10, padding: 12, borderWidth: 1, borderColor: "#d4dfd1" },
  zone: { fontSize: 16, fontWeight: "700" },
});
