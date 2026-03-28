import React, { useEffect, useMemo, useState } from "react";
import { Dimensions, ScrollView, StyleSheet, Text, View } from "react-native";
import { BarChart, PieChart } from "react-native-chart-kit";

import { WeeklyStats, getWeeklyStats } from "../../lib/api";

const chartConfig = {
  backgroundGradientFrom: "#ffffff",
  backgroundGradientTo: "#ffffff",
  color: (opacity = 1) => `rgba(34, 139, 34, ${opacity})`,
};

export function StatisticsScreen() {
  const [stats, setStats] = useState<WeeklyStats | null>(null);

  useEffect(() => {
    getWeeklyStats().then(setStats).catch(() => setStats(null));
  }, []);

  const pieData = useMemo(() => {
    if (!stats) return [];
    return Object.entries(stats.zone_breakdown).map(([name, value], index) => ({
      name,
      population: value,
      color: ["#5f8f3f", "#8bbc5f", "#b5d990", "#4f6f3f"][index % 4],
      legendFontColor: "#1f2a1f",
      legendFontSize: 12,
    }));
  }, [stats]);

  const chartWidth = Math.min(Dimensions.get("window").width - 32, 480);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Weekly Statistics</Text>
      {stats ? (
        <>
          <View style={styles.hero}>
            <Text style={styles.heroTitle}>You saved {stats.saved_gal.toFixed(1)} gallons this week</Text>
            <Text>${stats.saved_usd.toFixed(2)} saved</Text>
            <Text>Projected monthly: ${(stats.saved_usd * 4.3).toFixed(2)}</Text>
          </View>
          <BarChart
            width={chartWidth}
            height={220}
            data={{
              labels: ["Your usage", "Bay avg"],
              datasets: [{ data: [stats.actual_gal, stats.baseline_gal] }],
            }}
            chartConfig={chartConfig}
            fromZero
            yAxisSuffix=" gal"
          />
          {pieData.length > 0 ? (
            <PieChart
              data={pieData}
              width={chartWidth}
              height={220}
              accessor="population"
              backgroundColor="transparent"
              chartConfig={chartConfig}
              paddingLeft="8"
            />
          ) : null}
          <View style={styles.table}>
            <Text>Skipped events: {stats.skipped_events}</Text>
            <Text>Savings rate: {stats.saved_pct.toFixed(1)}%</Text>
            <Text>Days skipped due to rain/moisture:</Text>
            {stats.skipped_days.length === 0 ? <Text>- none</Text> : null}
            {stats.skipped_days.map((day) => (
              <Text key={day}>- {day}</Text>
            ))}
          </View>
        </>
      ) : (
        <Text>Stats unavailable yet.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f7f2" },
  content: { padding: 16, alignItems: "center", gap: 14 },
  title: { fontSize: 22, fontWeight: "700", alignSelf: "flex-start" },
  hero: { width: "100%", backgroundColor: "#e9f2e4", borderRadius: 10, padding: 12 },
  heroTitle: { fontSize: 18, fontWeight: "700" },
  table: { width: "100%", backgroundColor: "white", borderRadius: 10, padding: 12 },
});
