import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import { router } from "expo-router";

import { Theme } from "@/constants/theme";
import { getToken } from "@/services/storage.service";

export default function SplashScreen() {

  useEffect(() => {

    const checkLogin = async () => {

      const token = await getToken();

      setTimeout(() => {

        if (token) {
          router.replace("/home");
        } else {
          router.replace("/auth/login");
        }

      }, 2000);

    };

    checkLogin();

  }, []);

  return (
    <View style={styles.container}>

      <Text style={styles.logo}>
        Fusion
      </Text>

      <Text style={styles.subtitle}>
        Banking & Mobile Money
      </Text>

      <ActivityIndicator
        size="large"
        color={Theme.colors.primary}
      />

    </View>
  );
}

const styles = StyleSheet.create({

  container: {

    flex: 1,

    backgroundColor: Theme.colors.background,

    justifyContent: "center",

    alignItems: "center",

    padding: Theme.spacing.lg,
  },

  logo: {

    fontSize: 40,

    fontWeight: "700",

    color: Theme.colors.primary,

    marginBottom: 10,
  },

  subtitle: {

    fontSize: 18,

    color: Theme.colors.textSecondary,

    marginBottom: 40,
  },

});