import React, { useEffect, useState } from "react";
import { Button, ScrollView, StyleSheet, Text, View } from "react-native";

import { WeeklySchedule, getWeeklySchedule } from "../../lib/api";

export function AIScheduleScreen() {
  const [schedule, setSchedule] = useState<WeeklySchedule | null>(null);
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      setSchedule(await getWeeklySchedule());
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>AI Weekly Schedule</Text>
      <Button title="Recompute schedule" onPress={load} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {schedule?.schedule.map((item, index) => (
        <View key={`${item.zone}-${index}`} style={styles.card}>
          <Text style={styles.zone}>{item.zone}</Text>
          <Text>{item.day}</Text>
          <Text>{item.duration_min.toFixed(1)} min</Text>
          <Text>{item.reason}</Text>
        </View>
      ))}
      {schedule ? (
        <View style={styles.summary}>
          <Text>Weekly gallons: {schedule.weekly_gallons_needed.toFixed(1)}</Text>
          <Text>Savings estimate: {schedule.estimated_savings_vs_baseline.toFixed(1)}%</Text>
          <Text>LLM used: {String(schedule.llm_used)}</Text>
          <Text>Fallback used: {String(schedule.llm_fallback_used)}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f7f2" },
  content: { padding: 16, gap: 10 },
  title: { fontSize: 22, fontWeight: "700" },
  card: { backgroundColor: "white", borderRadius: 10, padding: 12, borderWidth: 1, borderColor: "#d4dfd1" },
  zone: { fontWeight: "700" },
  summary: { marginTop: 10, backgroundColor: "#e9f2e4", padding: 12, borderRadius: 10 },
  error: { color: "crimson" },
});
