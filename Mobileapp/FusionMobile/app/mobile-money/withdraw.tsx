import React, {
    useEffect,
    useState,
  } from "react";
  
  import {
    View,
    Text,
    TextInput,
    StyleSheet,
    Pressable,
    ActivityIndicator,
    Alert,
    ScrollView,
  } from "react-native";
  
  import {
    router,
  } from "expo-router";
  
  import {
    useAuth,
  } from "../../context/AuthContext";
  
  import mpesaService, {
    Wallet,
  } from "../../services/mpesa.service";
  
  import {
    Theme,
  } from "../../constants/theme";
  
  
  // =====================================================
  // Withdrawal Screen
  // =====================================================
  
  export default function WithdrawScreen() {
  
    const {
      user,
    } = useAuth();
  
  
    const [wallets, setWallets] =
      useState<Wallet[]>([]);
  
    const [walletId, setWalletId] =
      useState<number | null>(null);
  
    const [amount, setAmount] =
      useState("");
  
    const [loadingWallets, setLoadingWallets] =
      useState(true);
  
    const [loading, setLoading] =
      useState(false);
  
    const [error, setError] =
      useState("");
  
  
    // ===================================================
    // Load Wallets
    // ===================================================
  
    useEffect(() => {
  
      const loadWallets = async () => {
  
        try {
  
          if (!user?.customer_id) {
            return;
          }
  
  
          const result =
            await mpesaService.getCustomerWallets(
              Number(user.customer_id)
            );
  
  
          setWallets(result);
  
  
          const defaultWallet =
            result.find(
              wallet => wallet.default
            );
  
  
          if (defaultWallet) {
  
            setWalletId(
              defaultWallet.wallet_id
            );
  
          } else if (result.length > 0) {
  
            setWalletId(
              result[0].wallet_id
            );
  
          }
  
        } catch (err: any) {
  
          setError(
            err?.response?.data?.error ||
            "Unable to load wallets."
          );
  
        } finally {
  
          setLoadingWallets(false);
  
        }
  
      };
  
  
      loadWallets();
  
    }, [user]);
  
  
    // ===================================================
    // Withdrawal
    // ===================================================
  
    const handleWithdraw = async () => {
  
      setError("");
  
  
      const numericAmount =
        Number(amount);
  
  
      if (!walletId) {
  
        setError(
          "Please select a wallet."
        );
  
        return;
  
      }
  
  
      if (
        !amount.trim() ||
        Number.isNaN(numericAmount) ||
        numericAmount <= 0
      ) {
  
        setError(
          "Please enter a valid amount."
        );
  
        return;
  
      }
  
  
      if (!user?.account_id) {
  
        setError(
          "Your account could not be found."
        );
  
        return;
  
      }
  
  
      try {
  
        setLoading(true);
  
  
        const response =
          await mpesaService.withdraw({
  
            account_id:
              Number(user.account_id),
  
            wallet_id:
              walletId,
  
            amount:
              numericAmount,
  
            narration:
              "M-Pesa withdrawal",
  
          });
  
  
        console.log(
          "WITHDRAWAL RESPONSE:",
          response
        );
  
  
        Alert.alert(
  
          "Withdrawal Successful",
  
          `R${numericAmount.toFixed(2)} has been withdrawn successfully.`,
  
          [
  
            {
              text: "OK",
  
              onPress: () =>
                router.back(),
  
            },
  
          ]
  
        );
  
      } catch (err: any) {
  
        console.log(
          "WITHDRAWAL ERROR:",
          err?.response?.data
        );
  
  
        setError(
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Unable to complete withdrawal."
        );
  
      } finally {
  
        setLoading(false);
  
      }
  
    };
  
  
    return (
  
      <ScrollView
  
        style={styles.container}
  
        contentContainerStyle={styles.content}
  
      >
  
        {/* Header */}
  
        <View style={styles.header}>
  
          <Pressable
            onPress={() => router.back()}
          >
  
            <Text style={styles.back}>
              ←
            </Text>
  
          </Pressable>
  
  
          <View>
  
            <Text style={styles.title}>
              Withdraw via M-Pesa
            </Text>
  
            <Text style={styles.subtitle}>
              Send money from Fusion to your M-Pesa wallet
            </Text>
  
          </View>
  
        </View>
  
  
        {/* Error */}
  
        {error ? (
  
          <View style={styles.errorBox}>
  
            <Text style={styles.errorText}>
              {error}
            </Text>
  
          </View>
  
        ) : null}
  
  
        {/* Wallet */}
  
        <Text style={styles.label}>
          Select M-Pesa Wallet
        </Text>
  
  
        {loadingWallets ? (
  
          <ActivityIndicator
            color={Theme.colors.primary}
          />
  
        ) : wallets.length === 0 ? (
  
          <View style={styles.empty}>
  
            <Text style={styles.emptyText}>
              No M-Pesa wallet is linked to your account.
            </Text>
  
            <Pressable
  
              style={styles.secondaryButton}
  
              onPress={() =>
                router.push(
                  "/mobile-money/wallets"
                )
              }
  
            >
  
              <Text
                style={
                  styles.secondaryButtonText
                }
              >
                Manage Wallets
              </Text>
  
            </Pressable>
  
          </View>
  
        ) : (
  
          wallets.map(wallet => (
  
            <Pressable
  
              key={wallet.wallet_id}
  
              style={[
  
                styles.wallet,
  
                walletId === wallet.wallet_id &&
                  styles.selectedWallet,
  
              ]}
  
              onPress={() =>
                setWalletId(
                  wallet.wallet_id
                )
              }
  
            >
  
              <Text style={styles.walletName}>
  
                {wallet.wallet_name ||
                  "M-Pesa Wallet"}
  
              </Text>
  
  
              <Text style={styles.walletPhone}>
  
                {wallet.phone_number}
  
              </Text>
  
  
              {wallet.default && (
  
                <Text style={styles.default}>
                  DEFAULT
                </Text>
  
              )}
  
            </Pressable>
  
          ))
  
        )}
  
  
        {/* Amount */}
  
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
  
            onChangeText={setAmount}
  
            placeholder="0.00"
  
            placeholderTextColor={
              Theme.colors.textSecondary
            }
  
            keyboardType="decimal-pad"
  
          />
  
        </View>
  
  
        {/* Button */}
  
        <Pressable
  
          style={[
  
            styles.button,
  
            loading &&
              styles.disabled,
  
          ]}
  
          disabled={loading}
  
          onPress={handleWithdraw}
  
        >
  
          {loading ? (
  
            <ActivityIndicator
              color="#FFFFFF"
            />
  
          ) : (
  
            <Text style={styles.buttonText}>
              Withdraw via M-Pesa
            </Text>
  
          )}
  
        </Pressable>
  
      </ScrollView>
  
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
  
    header: {
  
      flexDirection: "row",
  
      alignItems: "center",
  
      marginBottom: 25,
  
    },
  
    back: {
  
      fontSize: 32,
  
      color:
        Theme.colors.primary,
  
      marginRight: 15,
  
    },
  
    title: {
  
      fontSize: 26,
  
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
  
    label: {
  
      fontSize: 14,
  
      fontWeight: "600",
  
      color:
        Theme.colors.textPrimary,
  
      marginTop: 20,
  
      marginBottom: 8,
  
    },
  
    wallet: {
  
      backgroundColor:
        Theme.colors.surface,
  
      borderWidth: 1,
  
      borderColor:
        Theme.colors.border,
  
      borderRadius: 12,
  
      padding: 15,
  
      marginBottom: 10,
  
    },
  
    selectedWallet: {
  
      borderWidth: 2,
  
      borderColor:
        Theme.colors.primary,
  
    },
  
    walletName: {
  
      fontSize: 16,
  
      fontWeight: "700",
  
      color:
        Theme.colors.textPrimary,
  
    },
  
    walletPhone: {
  
      marginTop: 4,
  
      color:
        Theme.colors.textSecondary,
  
    },
  
    default: {
  
      marginTop: 5,
  
      fontSize: 11,
  
      fontWeight: "700",
  
      color:
        Theme.colors.primary,
  
    },
  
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
  
      fontSize: 20,
  
      color:
        Theme.colors.textPrimary,
  
      paddingVertical: 14,
  
    },
  
    button: {
  
      marginTop: 30,
  
      backgroundColor:
        Theme.colors.primary,
  
      borderRadius: 12,
  
      paddingVertical: 16,
  
      alignItems: "center",
  
    },
  
    disabled: {
  
      opacity: 0.6,
  
    },
  
    buttonText: {
  
      color: "#FFFFFF",
  
      fontSize: 16,
  
      fontWeight: "700",
  
    },
  
    errorBox: {
  
      backgroundColor: "#FEE2E2",
  
      borderRadius: 10,
  
      padding: 12,
  
    },
  
    errorText: {
  
      color:
        Theme.colors.error,
  
    },
  
    empty: {
  
      backgroundColor:
        Theme.colors.surface,
  
      padding: 20,
  
      borderRadius: 12,
  
    },
  
    emptyText: {
  
      color:
        Theme.colors.textSecondary,
  
    },
  
    secondaryButton: {
  
      marginTop: 15,
  
      borderWidth: 1,
  
      borderColor:
        Theme.colors.primary,
  
      borderRadius: 10,
  
      padding: 12,
  
      alignItems: "center",
  
    },
  
    secondaryButtonText: {
  
      color:
        Theme.colors.primary,
  
      fontWeight: "700",
  
    },
  
  });