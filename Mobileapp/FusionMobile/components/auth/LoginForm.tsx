import React, { useState } from "react";

import {
  View,
  Text,
  StyleSheet,
} from "react-native";

import { router } from "expo-router";

import { useAuth } from "../../context/AuthContext";

import AppInput from "../common/AppInput";
import AppButton from "../common/AppButton";

import { Theme } from "../../constants/theme";


export default function LoginForm() {

  const { signIn } = useAuth();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");


  // =====================================================
  // LOGIN
  // =====================================================

  const handleLogin = async () => {

    setError("");

    // -----------------------------------------
    // Validate fields
    // -----------------------------------------

    if (!email.trim() || !password) {

      setError(
        "Please enter email and password"
      );

      return;
    }


    try {

      setLoading(true);


      console.log("");
      console.log(
        "======================================"
      );

      console.log(
        "LOGIN FORM"
      );

      console.log(
        "======================================"
      );

      console.log(
        "Starting signIn()..."
      );

      console.log(
        "Email:",
        email.trim()
      );


      // -----------------------------------------
      // Call AuthContext
      // -----------------------------------------

      await signIn(
        email.trim(),
        password
      );


      // -----------------------------------------
      // Login succeeded
      // -----------------------------------------

      console.log(
        "======================================"
      );

      console.log(
        "signIn() FINISHED SUCCESSFULLY"
      );

      console.log(
        "======================================"
      );


      console.log(
        "Going to dashboard..."
      );


      // -----------------------------------------
      // Navigate to dashboard
      // -----------------------------------------

      router.replace("/(tabs)");


    } catch (err: any) {

      // -----------------------------------------
      // Login failed
      // -----------------------------------------

      console.log("");
      console.log(
        "======================================"
      );

      console.log(
        "LOGIN FORM ERROR"
      );

      console.log(
        "======================================"
      );


      console.log(
        "FULL ERROR:",
        err
      );


      console.log(
        "ERROR MESSAGE:",
        err?.message
      );


      console.log(
        "ERROR STATUS:",
        err?.response?.status
      );


      console.log(
        "ERROR DATA:",
        err?.response?.data
      );


      console.log(
        "ERROR URL:",
        err?.config?.url
      );


      console.log(
        "ERROR BASE URL:",
        err?.config?.baseURL
      );


      console.log(
        "======================================"
      );


      // -----------------------------------------
      // Display appropriate error
      // -----------------------------------------

      if (
        err?.response?.status === 401
      ) {

        setError(
          "Invalid email or password"
        );

      }

      else if (
        err?.response?.data?.message
      ) {

        setError(
          err.response.data.message
        );

      }

      else if (
        err?.response?.data?.error
      ) {

        setError(
          err.response.data.error
        );

      }

      else if (
        err?.message
      ) {

        setError(
          err.message
        );

      }

      else {

        setError(
          "Login failed. Check the terminal for details."
        );

      }

    }

    finally {

      setLoading(false);

    }

  };


  // =====================================================
  // SCREEN
  // =====================================================

  return (

    <View style={styles.container}>


      {/* =========================================
          TITLE
      ========================================== */}

      <Text style={styles.title}>
        Welcome Back
      </Text>


      <Text style={styles.subtitle}>
        Sign in to access your Fusion account
      </Text>


      {/* =========================================
          EMAIL
      ========================================== */}

      <AppInput

        label="Email"

        value={email}

        onChangeText={setEmail}

        placeholder="Enter your email"

        keyboardType="email-address"

        autoCapitalize="none"

        autoCorrect={false}

      />


      {/* =========================================
          PASSWORD
      ========================================== */}

      <AppInput

        label="Password"

        value={password}

        onChangeText={setPassword}

        placeholder="Enter your password"

        secureTextEntry

      />


      {/* =========================================
          ERROR
      ========================================== */}

      {error ? (

        <Text style={styles.error}>

          {error}

        </Text>

      ) : null}


      {/* =========================================
          LOGIN BUTTON
      ========================================== */}

      <AppButton

        title="Sign In"

        loading={loading}

        onPress={handleLogin}

      />


      {/* =========================================
          FORGOT PASSWORD
      ========================================== */}

      <Text

        style={styles.link}

        onPress={() =>
          router.push(
            "/auth/forgot-password"
          )
        }

      >

        Forgot Password?

      </Text>


      {/* =========================================
          REGISTER
      ========================================== */}

      <Text style={styles.registerText}>

        Don't have an account?


        <Text

          style={styles.link}

          onPress={() =>
            router.push(
              "/auth/register"
            )
          }

        >

          {" "}Create Account

        </Text>

      </Text>


    </View>

  );

}


// =====================================================
// STYLES
// =====================================================

const styles = StyleSheet.create({

  container: {

    width: "100%",

  },


  title: {

    fontSize: 32,

    fontWeight: "700",

    color:
      Theme.colors.textPrimary,

    marginBottom: 8,

  },


  subtitle: {

    fontSize: 16,

    color:
      Theme.colors.textSecondary,

    marginBottom: 32,

  },


  error: {

    color:
      Theme.colors.error,

    marginBottom: 15,

  },


  link: {

    marginTop: 20,

    textAlign: "center",

    color:
      Theme.colors.primary,

    fontWeight: "600",

  },


  registerText: {

    marginTop: 25,

    textAlign: "center",

    color:
      Theme.colors.textSecondary,

  },

});