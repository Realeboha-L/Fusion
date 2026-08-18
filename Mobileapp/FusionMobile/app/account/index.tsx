import React from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

import {
  router,
} from "expo-router";

import {
  useAuth,
} from "../../context/AuthContext";


export default function AccountScreen() {

  const {
    user,
  } = useAuth();


  return (

    <View style={styles.container}>

      <Text style={styles.title}>
        My Account
      </Text>


      <View style={styles.card}>

        <Text style={styles.label}>
          Username
        </Text>

        <Text style={styles.value}>
          {user?.username || "N/A"}
        </Text>


        <Text style={styles.label}>
          User ID
        </Text>

        <Text style={styles.value}>
          {user?.user_id || "N/A"}
        </Text>


        <Text style={styles.label}>
          Customer ID
        </Text>

        <Text style={styles.value}>
          {user?.customer_id || "N/A"}
        </Text>


        <Text style={styles.label}>
          Account ID
        </Text>

        <Text style={styles.value}>
          {user?.account_id || "N/A"}
        </Text>


        <Text style={styles.label}>
          Role
        </Text>

        <Text style={styles.value}>
          {user?.role || "N/A"}
        </Text>

      </View>


      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          router.replace(
            "/(tabs)"
          )
        }
      >

        <Text style={styles.buttonText}>
          Back to Dashboard
        </Text>

      </TouchableOpacity>

    </View>

  );

}


const styles =
  StyleSheet.create({

    container: {

      flex: 1,

      padding: 24,

      backgroundColor: "#f5f7fb",

    },


    title: {

      fontSize: 28,

      fontWeight: "700",

      marginBottom: 20,

    },


    card: {

      backgroundColor: "#fff",

      borderRadius: 15,

      padding: 20,

    },


    label: {

      fontSize: 13,

      color: "#6b7280",

      marginTop: 12,

    },


    value: {

      fontSize: 17,

      fontWeight: "600",

      marginTop: 4,

    },


    button: {

      backgroundColor: "#172554",

      padding: 16,

      borderRadius: 10,

      marginTop: 25,

      alignItems: "center",

    },


    buttonText: {

      color: "#fff",

      fontWeight: "700",

    },

  });