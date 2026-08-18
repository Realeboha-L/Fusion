import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ActivityIndicator,
} from "react-native";

import { router } from "expo-router";

import { useAuth } from "../../context/AuthContext";

import transactionService from "../../services/transaction.service";

import { Theme } from "../../constants/theme";


// =====================================================
// Transfer Screen
// =====================================================

export default function TransferScreen() {

  const {
    user,
  } = useAuth();


  // ===================================================
  // State
  // ===================================================

  const [destinationAccount, setDestinationAccount] =
    useState("");

  const [amount, setAmount] =
    useState("");

  const [description, setDescription] =
    useState("");


  const [loading, setLoading] =
    useState(false);


  const [error, setError] =
    useState("");



  // ===================================================
  // Transfer
  // ===================================================

  const handleTransfer = async () => {

    setError("");


    // -------------------------------------------------
    // Check authentication
    // -------------------------------------------------

    if (!user) {

      setError(
        "You are not logged in."
      );

      return;

    }


    // -------------------------------------------------
    // Check account
    // -------------------------------------------------

    if (!user.account_id) {

      setError(
        "Your account could not be found."
      );

      return;

    }


    // -------------------------------------------------
    // Validate destination account
    // -------------------------------------------------

    if (!destinationAccount.trim()) {

      setError(
        "Please enter the recipient account number."
      );

      return;

    }


    // -------------------------------------------------
    // Prevent transfer to same account
    // -------------------------------------------------

    if (
      destinationAccount.trim() ===
      String(user.account_id)
    ) {

      setError(
        "You cannot transfer money to your own account."
      );

      return;

    }


    // -------------------------------------------------
    // Validate amount
    // -------------------------------------------------

    const transferAmount =
      Number(amount);


    if (
      !amount.trim() ||
      Number.isNaN(transferAmount) ||
      transferAmount <= 0
    ) {

      setError(
        "Please enter a valid transfer amount."
      );

      return;

    }


    try {

      setLoading(true);


      console.log(
        "================================"
      );

      console.log(
        "TRANSFER STARTED"
      );

      console.log(
        "================================"
      );


      console.log(
        "Source account:",
        user.account_id
      );


      console.log(
        "Destination account:",
        destinationAccount.trim()
      );


      console.log(
        "Amount:",
        transferAmount
      );


      // ------------------------------------------------
      // Call backend
      // ------------------------------------------------

      const response =
        await transactionService.transfer({

          source_account_id:
            user.account_id,

          destination_account_id:
            Number(
              destinationAccount.trim()
            ),

          amount:
            transferAmount,

          narration:
            description.trim() ||
            undefined,

        });


      console.log(
        "TRANSFER RESPONSE:",
        response
      );


      // ------------------------------------------------
      // Success
      // ------------------------------------------------

      Alert.alert(

        "Transfer Successful",

        `R${transferAmount.toFixed(2)} has been transferred successfully.`,

        [

          {
            text: "OK",

            onPress: () => {

              router.back();

            },

          },

        ]

      );


    } catch (err: any) {

      console.log(
        "================================"
      );

      console.log(
        "TRANSFER ERROR"
      );

      console.log(
        "================================"
      );


      console.log(
        err
      );


      console.log(
        "STATUS:",
        err?.response?.status
      );


      console.log(
        "DATA:",
        err?.response?.data
      );


      // ------------------------------------------------
      // Backend error
      // ------------------------------------------------

      if (
        err?.response?.data?.message
      ) {

        setError(
          err.response.data.message
        );

      } else if (
        err?.response?.data?.error
      ) {

        setError(
          err.response.data.error
        );

      } else {

        setError(
          "Unable to complete the transfer. Please try again."
        );

      }

    } finally {

      setLoading(false);

    }

  };


  // ===================================================
  // Screen
  // ===================================================

  return (

    <KeyboardAvoidingView

      style={styles.container}

      behavior={
        Platform.OS === "ios"
          ? "padding"
          : undefined
      }

    >

      <ScrollView

        contentContainerStyle={
          styles.content
        }

        keyboardShouldPersistTaps="handled"

      >


        {/* ==========================================
            Header
        =========================================== */}

        <View style={styles.header}>

          <Pressable
            onPress={() => router.back()}
          >

            <Text style={styles.backButton}>
              ←
            </Text>

          </Pressable>


          <View>

            <Text style={styles.title}>
              Transfer Money
            </Text>

            <Text style={styles.subtitle}>
              Send money to another Fusion account
            </Text>

          </View>

        </View>



        {/* ==========================================
            From Account
        =========================================== */}

        <View style={styles.card}>

          <Text style={styles.label}>
            From Account
          </Text>


          <Text style={styles.accountNumber}>

            {user?.account_id
              ? `Account ${user.account_id}`
              : "No account"}

          </Text>


          <Text style={styles.accountDescription}>
            Your Fusion account
          </Text>

        </View>



        {/* ==========================================
            Recipient Account
        =========================================== */}

        <View style={styles.field}>

          <Text style={styles.label}>
            Recipient Account
          </Text>


          <TextInput

            style={styles.input}

            value={
              destinationAccount
            }

            onChangeText={
              setDestinationAccount
            }

            placeholder="Enter recipient account ID"

            placeholderTextColor={
              Theme.colors.textSecondary
            }

            keyboardType="numeric"

            autoCorrect={false}

          />

        </View>



        {/* ==========================================
            Amount
        =========================================== */}

        <View style={styles.field}>

          <Text style={styles.label}>
            Amount
          </Text>


          <View style={styles.amountContainer}>

            <Text style={styles.currency}>
              R
            </Text>


            <TextInput

              style={styles.amountInput}

              value={amount}

              onChangeText={
                setAmount
              }

              placeholder="0.00"

              placeholderTextColor={
                Theme.colors.textSecondary
              }

              keyboardType="decimal-pad"

            />

          </View>

        </View>



        {/* ==========================================
            Description
        =========================================== */}

        <View style={styles.field}>

          <Text style={styles.label}>
            Description
          </Text>


          <TextInput

            style={[
              styles.input,
              styles.descriptionInput,
            ]}

            value={description}

            onChangeText={
              setDescription
            }

            placeholder="Optional"

            placeholderTextColor={
              Theme.colors.textSecondary
            }

            multiline

            numberOfLines={3}

          />

        </View>



        {/* ==========================================
            Error
        =========================================== */}

        {error ? (

          <View style={styles.errorBox}>

            <Text style={styles.errorText}>

              {error}

            </Text>

          </View>

        ) : null}



        {/* ==========================================
            Transfer Button
        =========================================== */}

        <Pressable

          style={({ pressed }) => [

            styles.transferButton,

            pressed &&
              styles.buttonPressed,

            loading &&
              styles.buttonDisabled,

          ]}

          onPress={
            handleTransfer
          }

          disabled={loading}

        >

          {loading ? (

            <ActivityIndicator
              color="#FFFFFF"
            />

          ) : (

            <Text style={styles.buttonText}>
              Transfer Money
            </Text>

          )}

        </Pressable>



        {/* ==========================================
            Security Information
        =========================================== */}

        <View style={styles.infoBox}>

          <Text style={styles.infoTitle}>
            Transfer Information
          </Text>


          <Text style={styles.infoText}>
            Transfers are made directly between Fusion accounts.
          </Text>


          <Text style={styles.infoText}>
            Please verify the recipient account before confirming the transfer.
          </Text>

        </View>


      </ScrollView>

    </KeyboardAvoidingView>

  );

}


// =====================================================
// Styles
// =====================================================

const styles = StyleSheet.create({

  container: {

    flex: 1,

    backgroundColor:
      Theme.colors.background,

  },


  content: {

    padding: 20,

    paddingBottom: 50,

  },


  // ===================================================
  // Header
  // ===================================================

  header: {

    flexDirection: "row",

    alignItems: "center",

    marginBottom: 30,

  },


  backButton: {

    fontSize: 32,

    color:
      Theme.colors.primary,

    marginRight: 15,

  },


  title: {

    fontSize: 28,

    fontWeight: "700",

    color:
      Theme.colors.textPrimary,

  },


  subtitle: {

    fontSize: 14,

    color:
      Theme.colors.textSecondary,

    marginTop: 4,

  },


  // ===================================================
  // Card
  // ===================================================

  card: {

    backgroundColor:
      Theme.colors.surface,

    borderRadius: 15,

    padding: 18,

    marginBottom: 25,

    borderWidth: 1,

    borderColor:
      Theme.colors.border,

  },


  // ===================================================
  // Fields
  // ===================================================

  field: {

    marginBottom: 20,

  },


  label: {

    fontSize: 14,

    fontWeight: "600",

    color:
      Theme.colors.textPrimary,

    marginBottom: 8,

  },


  input: {

    backgroundColor:
      Theme.colors.surface,

    borderWidth: 1,

    borderColor:
      Theme.colors.border,

    borderRadius: 12,

    paddingHorizontal: 15,

    paddingVertical: 14,

    fontSize: 16,

    color:
      Theme.colors.textPrimary,

  },


  descriptionInput: {

    minHeight: 90,

    textAlignVertical: "top",

  },


  // ===================================================
  // Account
  // ===================================================

  accountNumber: {

    fontSize: 18,

    fontWeight: "700",

    color:
      Theme.colors.textPrimary,

  },


  accountDescription: {

    fontSize: 13,

    color:
      Theme.colors.textSecondary,

    marginTop: 4,

  },


  // ===================================================
  // Amount
  // ===================================================

  amountContainer: {

    flexDirection: "row",

    alignItems: "center",

    backgroundColor:
      Theme.colors.surface,

    borderWidth: 1,

    borderColor:
      Theme.colors.border,

    borderRadius: 12,

    paddingHorizontal: 15,

  },


  currency: {

    fontSize: 22,

    fontWeight: "700",

    color:
      Theme.colors.textPrimary,

    marginRight: 8,

  },


  amountInput: {

    flex: 1,

    paddingVertical: 14,

    fontSize: 20,

    color:
      Theme.colors.textPrimary,

  },


  // ===================================================
  // Error
  // ===================================================

  errorBox: {

    backgroundColor:
      "#FEE2E2",

    borderRadius: 10,

    padding: 12,

    marginBottom: 20,

  },


  errorText: {

    color:
      Theme.colors.error,

    fontSize: 14,

  },


  // ===================================================
  // Button
  // ===================================================

  transferButton: {

    backgroundColor:
      Theme.colors.primary,

    borderRadius: 12,

    paddingVertical: 16,

    alignItems: "center",

    justifyContent: "center",

    minHeight: 55,

  },


  buttonPressed: {

    opacity: 0.7,

  },


  buttonDisabled: {

    opacity: 0.6,

  },


  buttonText: {

    color: "#FFFFFF",

    fontSize: 16,

    fontWeight: "700",

  },


  // ===================================================
  // Information
  // ===================================================

  infoBox: {

    marginTop: 25,

    padding: 16,

    backgroundColor:
      Theme.colors.surface,

    borderRadius: 12,

    borderWidth: 1,

    borderColor:
      Theme.colors.border,

  },


  infoTitle: {

    fontSize: 15,

    fontWeight: "700",

    color:
      Theme.colors.textPrimary,

    marginBottom: 8,

  },


  infoText: {

    fontSize: 13,

    color:
      Theme.colors.textSecondary,

    marginBottom: 5,

    lineHeight: 19,

  },

});