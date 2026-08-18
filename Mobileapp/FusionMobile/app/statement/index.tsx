import React from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";

export default function StatementScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Account Statement
      </Text>

      <Text>
        Your account statement will appear here.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 20,
  },
});