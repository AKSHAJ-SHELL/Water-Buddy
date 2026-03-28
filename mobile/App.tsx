import React, { useState } from "react";
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { StatusBar } from "expo-status-bar";

import { HomeDashboardScreen } from "./src/features/dashboard/HomeDashboardScreen";
import { OnboardingScreen } from "./src/features/onboarding/OnboardingScreen";
import { AIScheduleScreen } from "./src/features/schedule/AIScheduleScreen";
import { SettingsScreen } from "./src/features/settings/SettingsScreen";
import { StatisticsScreen } from "./src/features/stats/StatisticsScreen";
import { ZoneDetailScreen } from "./src/features/zones/ZoneDetailScreen";

type TabKey = "onboarding" | "home" | "schedule" | "stats" | "zone" | "settings";

const tabs: { key: TabKey; label: string }[] = [
  { key: "onboarding", label: "Onboard" },
  { key: "home", label: "Home" },
  { key: "schedule", label: "Schedule" },
  { key: "stats", label: "Stats" },
  { key: "zone", label: "Zone" },
  { key: "settings", label: "Settings" },
];

function ActiveScreen({ tab }: { tab: TabKey }) {
  if (tab === "onboarding") return <OnboardingScreen />;
  if (tab === "home") return <HomeDashboardScreen />;
  if (tab === "schedule") return <AIScheduleScreen />;
  if (tab === "stats") return <StatisticsScreen />;
  if (tab === "zone") return <ZoneDetailScreen />;
  return <SettingsScreen />;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("home");

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <View style={styles.screen}>
        <ActiveScreen tab={activeTab} />
      </View>
      <View style={styles.tabBar}>
        {tabs.map((tab) => (
          <TouchableOpacity key={tab.key} onPress={() => setActiveTab(tab.key)} style={styles.tab}>
            <Text style={activeTab === tab.key ? styles.tabActiveText : styles.tabText}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f7f2" },
  screen: { flex: 1 },
  tabBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#d4dfd1",
    backgroundColor: "white",
  },
  tab: { paddingHorizontal: 4 },
  tabText: { color: "#567a45" },
  tabActiveText: { color: "#2f5f1d", fontWeight: "700" },
});
