import React from "react";

import {
  View,
  StyleSheet,
  Pressable,
  Text,
} from "react-native";

import {
  router,
} from "expo-router";

import LoginForm from "../../components/auth/LoginForm";

import { Theme } from "../../constants/theme";

import { Ionicons } from "@expo/vector-icons";


export default function Login() {


  return (

    <View style={styles.container}>


      {/* Back Button */}

      <Pressable

        style={styles.backButton}

        onPress={() => router.back()}

      >

        <Ionicons

          name="arrow-back"

          size={24}

          color={Theme.colors.textPrimary}

        />

        <Text style={styles.backText}>
          Back
        </Text>


      </Pressable>



      <View style={styles.logoContainer}>


        <View style={styles.logoCircle} />


      </View>



      <LoginForm />


    </View>

  );

}



const styles = StyleSheet.create({


  container: {

    flex: 1,

    backgroundColor:
      Theme.colors.background,

    justifyContent: "center",

    padding: 24,

  },


  backButton: {

    position: "absolute",

    top: 60,

    left: 24,

    flexDirection: "row",

    alignItems: "center",

  },


  backText: {

    marginLeft: 6,

    fontSize: 16,

    color:
      Theme.colors.textPrimary,

    fontWeight: "500",

  },


  logoContainer: {

    alignItems: "center",

    marginBottom: 40,

  },


  logoCircle: {

    width: 80,

    height: 80,

    borderRadius: 40,

    backgroundColor:
      Theme.colors.primary,

  },


});