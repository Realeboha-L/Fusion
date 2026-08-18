import React from "react";
import { View, StyleSheet } from "react-native";
import { Theme } from "../../constants/theme";

type Props = {
  children: React.ReactNode;
};

export default function AppCard({ children }: Props) {
  return (
    <View style={styles.card}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.radius.large,
    padding: Theme.spacing.lg,

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },

    elevation: 4,
  },
});