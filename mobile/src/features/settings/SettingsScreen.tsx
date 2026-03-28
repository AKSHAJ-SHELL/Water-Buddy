import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Button, StyleSheet, Switch, Text, TextInput, View } from "react-native";

import {
  getCurrentRecommendationContext,
  getZones,
  queryPlantCare,
  sendSprinklerCommand,
  type KnowledgeQueryResult,
  type RecommendationContext,
  type ZoneStatus,
} from "../../lib/api";

export function SettingsScreen() {
  const [zones, setZones] = useState<ZoneStatus[]>([]);
  const [loadingZones, setLoadingZones] = useState(false);
  const [statusText, setStatusText] = useState("Idle");
  const [context, setContext] = useState<RecommendationContext | null>(null);
  const [queryText, setQueryText] = useState("How often should I water tomatoes in Bay Area summer?");
  const [queryResult, setQueryResult] = useState<KnowledgeQueryResult | null>(null);
  const [selectedZone, setSelectedZone] = useState("");
  const [durationMin, setDurationMin] = useState("10");
  const [dryRun, setDryRun] = useState(true);

  useEffect(() => {
    async function loadZones() {
      setLoadingZones(true);
      try {
        const liveZones = await getZones();
        setZones(liveZones);
        setSelectedZone(liveZones[0]?.zone_label ?? "");
      } catch (error) {
        setStatusText(`Failed to load zones: ${(error as Error).message}`);
      } finally {
        setLoadingZones(false);
      }
    }
    loadZones();
  }, []);

  const zoneSummary = useMemo(() => {
    if (zones.length === 0) return "No zones found.";
    return zones.map((z) => `${z.zone_label} (${z.sensor_id})`).join(", ");
  }, [zones]);

  async function testRecommendationContext() {
    setStatusText("Loading recommendation context...");
    try {
      const payload = await getCurrentRecommendationContext();
      setContext(payload);
      setStatusText("Recommendation context loaded.");
    } catch (error) {
      setStatusText(`Context failed: ${(error as Error).message}`);
    }
  }

  async function runPlantCareQuery() {
    setStatusText("Querying plant care knowledge...");
    try {
      const payload = await queryPlantCare({ query: queryText, top_k: 5 });
      setQueryResult(payload);
      setStatusText("Plant care query complete.");
    } catch (error) {
      setStatusText(`Plant query failed: ${(error as Error).message}`);
    }
  }

  async function sendCommand() {
    setStatusText("Sending sprinkler command...");
    try {
      const payload = await sendSprinklerCommand({
        zone_label: selectedZone,
        duration_min: Number(durationMin),
        dry_run: dryRun,
      });
      setStatusText(`${payload.status.toUpperCase()}: ${payload.reason}`);
    } catch (error) {
      setStatusText(`Command failed: ${(error as Error).message}`);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.label}>Live zones:</Text>
      {loadingZones ? <ActivityIndicator /> : <Text>{zoneSummary}</Text>}

      <View style={styles.block}>
        <Text style={styles.label}>Test recommendation context</Text>
        <Button title="Fetch recommendation context" onPress={testRecommendationContext} />
        {context ? (
          <Text style={styles.smallText}>
            Weather: {context.weather_source} | ET0: {context.et0_in_day} | LLM: {String(context.llm_used)}
          </Text>
        ) : null}
      </View>

      <View style={styles.block}>
        <Text style={styles.label}>Plant-care query (RAG)</Text>
        <TextInput value={queryText} onChangeText={setQueryText} style={styles.input} />
        <Button title="Run query" onPress={runPlantCareQuery} />
        {queryResult ? <Text style={styles.smallText}>{queryResult.answer}</Text> : null}
      </View>

      <View style={styles.block}>
        <Text style={styles.label}>Sprinkler command</Text>
        <TextInput
          value={selectedZone}
          onChangeText={setSelectedZone}
          style={styles.input}
          placeholder="Zone label"
        />
        <TextInput
          value={durationMin}
          onChangeText={setDurationMin}
          style={styles.input}
          placeholder="Duration minutes"
          keyboardType="numeric"
        />
        <View style={styles.row}>
          <Text>Dry run mode</Text>
          <Switch value={dryRun} onValueChange={setDryRun} />
        </View>
        <Button title="Send sprinkler command" onPress={sendCommand} />
      </View>

      <Text style={styles.status}>{statusText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f4f7f2", gap: 10 },
  title: { fontSize: 22, fontWeight: "700" },
  label: { fontWeight: "700" },
  block: { backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#d4dfd1", borderRadius: 8, padding: 10, gap: 8 },
  input: { backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#d4dfd1", borderRadius: 6, padding: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  smallText: { fontSize: 12, color: "#445" },
  status: { fontSize: 12, color: "#334" },
});
