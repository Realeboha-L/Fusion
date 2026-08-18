import React, {
  useState,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";

import {
  router,
} from "expo-router";

import {
  useAuth,
} from "../../context/AuthContext";

import AppInput from "../../components/common/AppInput";

import AppButton from "../../components/common/AppButton";

import {
  depositMoney,
} from "../../services/transaction.service";

import {
  Theme,
} from "../../constants/theme";


export default function DepositScreen() {

  const {
    user,
  } = useAuth();


  const [amount, setAmount] =
    useState("");

  const [narration, setNarration] =
    useState("");


  const [loading, setLoading] =
    useState(false);


  const [error, setError] =
    useState("");


  const handleDeposit =
    async () => {

      setError("");


      // --------------------------------
      // Check authentication
      // --------------------------------

      if (!user) {

        setError(
          "You are not logged in."
        );

        return;

      }


      // --------------------------------
      // Check account
      // --------------------------------

      if (!user.account_id) {

        setError(
          "No account is associated with this user."
        );

        return;

      }


      // --------------------------------
      // Check amount
      // --------------------------------

      const numericAmount =
        Number(amount);


      if (!amount.trim()) {

        setError(
          "Please enter an amount."
        );

        return;

      }


      if (
        isNaN(numericAmount) ||
        numericAmount <= 0
      ) {

        setError(
          "Please enter a valid amount greater than zero."
        );

        return;

      }


      try {

        setLoading(true);


        console.log(
          "=============================="
        );

        console.log(
          "DEPOSIT"
        );

        console.log(
          "Account ID:",
          user.account_id
        );

        console.log(
          "Amount:",
          numericAmount
        );


        // --------------------------------
        // Call backend
        // --------------------------------

        const response =
          await depositMoney(

            user.account_id,

            numericAmount,

            narration.trim() ||
              "Cash deposit"

          );


        console.log(
          "Deposit response:",
          response
        );


        // --------------------------------
        // Success
        // --------------------------------

        Alert.alert(

          "Deposit Successful",

          `R ${numericAmount.toFixed(2)} has been deposited successfully.\n\nReference: ${response.transaction.reference}`,

          [

            {

              text: "OK",

              onPress: () => {

                setAmount("");

                setNarration("");

                router.back();

              },

            },

          ]

        );


      } catch (err: any) {

        console.log(
          "DEPOSIT ERROR:",
          err
        );


        console.log(
          "DEPOSIT ERROR DATA:",
          err?.response?.data
        );


        console.log(
          "DEPOSIT ERROR STATUS:",
          err?.response?.status
        );


        const message =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Unable to complete deposit.";


        setError(message);


      } finally {

        setLoading(false);

      }

    };


  return (

    <View style={styles.container}>

      {/* -------------------------------- */}
      {/* Header */}
      {/* -------------------------------- */}

      <Text style={styles.title}>
        Deposit Money
      </Text>


      <Text style={styles.subtitle}>
        Deposit money into your Fusion account.
      </Text>


      {/* -------------------------------- */}
      {/* Account */}
      {/* -------------------------------- */}

      <View style={styles.accountCard}>

        <Text style={styles.accountLabel}>
          Account
        </Text>

        <Text style={styles.accountValue}>
          Account #{user?.account_id ?? "N/A"}
        </Text>

      </View>


      {/* -------------------------------- */}
      {/* Amount */}
      {/* -------------------------------- */}

      <AppInput

        label="Amount"

        value={amount}

        onChangeText={setAmount}

        placeholder="Enter amount"

        keyboardType="decimal-pad"

      />


      {/* -------------------------------- */}
      {/* Narration */}
      {/* -------------------------------- */}

      <AppInput

        label="Narration (Optional)"

        value={narration}

        onChangeText={setNarration}

        placeholder="e.g. Cash deposit"

      />


      {/* -------------------------------- */}
      {/* Error */}
      {/* -------------------------------- */}

      {error ? (

        <Text style={styles.error}>
          {error}
        </Text>

      ) : null}


      {/* -------------------------------- */}
      {/* Deposit Button */}
      {/* -------------------------------- */}

      <AppButton

        title={
          loading
            ? "Processing..."
            : "Deposit"
        }

        loading={loading}

        onPress={handleDeposit}

      />


      {/* -------------------------------- */}
      {/* Cancel */}
      {/* -------------------------------- */}

      <Text

        style={styles.cancel}

        onPress={() =>
          router.back()
        }

      >

        Cancel

      </Text>


    </View>

  );

}


const styles =
  StyleSheet.create({

    container: {

      flex: 1,

      padding: 24,

      backgroundColor:
        Theme.colors.background,

    },


    title: {

      fontSize: 30,

      fontWeight: "700",

      color:
        Theme.colors.textPrimary,

      marginBottom: 8,

    },


    subtitle: {

      fontSize: 16,

      color:
        Theme.colors.textSecondary,

      marginBottom: 25,

    },


    accountCard: {

      padding: 18,

      borderRadius: 12,

      backgroundColor:
        Theme.colors.surface,

      marginBottom: 25,

    },


    accountLabel: {

      fontSize: 13,

      color:
        Theme.colors.textSecondary,

      marginBottom: 5,

    },


    accountValue: {

      fontSize: 18,

      fontWeight: "600",

      color:
        Theme.colors.textPrimary,

    },


    error: {

      color:
        Theme.colors.error,

      marginBottom: 15,

      fontSize: 14,

    },


    cancel: {

      textAlign: "center",

      marginTop: 20,

      color:
        Theme.colors.primary,

      fontWeight: "600",

    },

  });