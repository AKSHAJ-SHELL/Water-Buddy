import React, { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";

import { saveOnboarding } from "../../lib/api";

export function OnboardingScreen() {
  const [zipCode, setZipCode] = useState("94607");
  const [monthlyBill, setMonthlyBill] = useState("60");
  const [outdoorPct, setOutdoorPct] = useState("40");
  const [rate, setRate] = useState("0.007");
  const [status, setStatus] = useState("");

  async function onSubmit() {
    await saveOnboarding({
      zip_code: zipCode,
      monthly_bill_usd: Number(monthlyBill),
      outdoor_bill_pct: Number(outdoorPct),
      water_rate_per_gallon: Number(rate),
    });
    setStatus("Saved profile");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Onboarding</Text>
      <TextInput value={zipCode} onChangeText={setZipCode} placeholder="ZIP code" style={styles.input} />
      <TextInput value={monthlyBill} onChangeText={setMonthlyBill} placeholder="Monthly bill" style={styles.input} />
      <TextInput value={outdoorPct} onChangeText={setOutdoorPct} placeholder="Outdoor %" style={styles.input} />
      <TextInput value={rate} onChangeText={setRate} placeholder="Rate per gallon" style={styles.input} />
      <Button title="Save profile" onPress={onSubmit} />
      <Text>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 10, backgroundColor: "#f4f7f2" },
  title: { fontSize: 22, fontWeight: "700" },
  input: { backgroundColor: "white", borderRadius: 8, padding: 10, borderWidth: 1, borderColor: "#d4dfd1" },
});
