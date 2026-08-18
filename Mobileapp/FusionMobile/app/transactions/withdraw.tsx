import React from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";

export default function WithdrawScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Withdraw</Text>

      <Text style={styles.subtitle}>
        Withdraw money from your Fusion bank account.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 16,
    color: "#6B7280",
  },
});