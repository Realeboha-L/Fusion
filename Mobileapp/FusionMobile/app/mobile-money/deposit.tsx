import React, {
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
  // Deposit
  // =====================================================
  
  export default function DepositScreen() {
  
    const {
      user,
    } = useAuth();
  
  
    const [amount, setAmount] =
      useState("");
  
    const [walletId, setWalletId] =
      useState<number | null>(null);
  
    const [wallets, setWallets] =
      useState<Wallet[]>([]);
  
    const [loadingWallets, setLoadingWallets] =
      useState(true);
  
    const [loading, setLoading] =
      useState(false);
  
    const [error, setError] =
      useState("");
  
  
    // ===================================================
    // Load wallets
    // ===================================================
  
    React.useEffect(() => {
  
      const load = async () => {
  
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
  
      load();
  
    }, [user]);
  
  
    // ===================================================
    // Deposit
    // ===================================================
  
    const handleDeposit = async () => {
  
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
          await mpesaService.deposit({
  
            account_id:
              Number(user.account_id),
  
            wallet_id:
              walletId,
  
            amount:
              numericAmount,
  
            narration:
              "M-Pesa deposit",
  
          });
  
  
        Alert.alert(
  
          "Deposit Successful",
  
          `R${numericAmount.toFixed(2)} has been deposited into your Fusion account.`,
  
          [
  
            {
              text: "OK",
  
              onPress: () =>
                router.back(),
  
            },
  
          ]
  
        );
  
  
        console.log(
          "DEPOSIT RESPONSE:",
          response
        );
  
      } catch (err: any) {
  
        console.log(
          "DEPOSIT ERROR:",
          err?.response?.data
        );
  
  
        setError(
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Unable to complete deposit."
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
              Deposit via M-Pesa
            </Text>
  
            <Text style={styles.subtitle}>
              Add money to your Fusion account
            </Text>
  
          </View>
  
        </View>
  
  
        {error ? (
  
          <View style={styles.errorBox}>
  
            <Text style={styles.errorText}>
              {error}
            </Text>
  
          </View>
  
        ) : null}
  
  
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
              You don't have a mobile money wallet linked.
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
                style={styles.secondaryButtonText}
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
  
  
        <Pressable
  
          style={[
            styles.button,
            loading &&
              styles.disabled,
          ]}
  
          disabled={loading}
  
          onPress={handleDeposit}
  
        >
  
          {loading ? (
  
            <ActivityIndicator
              color="#FFFFFF"
            />
  
          ) : (
  
            <Text style={styles.buttonText}>
              Deposit via M-Pesa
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
  
      color:
        Theme.colors.textSecondary,
  
      marginTop: 4,
  
    },
  
    label: {
  
      marginTop: 20,
  
      marginBottom: 8,
  
      fontWeight: "600",
  
      color:
        Theme.colors.textPrimary,
  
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
  
      borderColor:
        Theme.colors.primary,
  
      borderWidth: 2,
  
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
  
      color:
        Theme.colors.primary,
  
      fontSize: 11,
  
      fontWeight: "700",
  
    },
  
    amountContainer: {
  
      flexDirection: "row",
  
      alignItems: "center",
  
      borderWidth: 1,
  
      borderColor:
        Theme.colors.border,
  
      borderRadius: 12,
  
      backgroundColor:
        Theme.colors.surface,
  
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
  
      paddingVertical: 14,
  
      color:
        Theme.colors.textPrimary,
  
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
  
      fontWeight: "700",
  
      fontSize: 16,
  
    },
  
    errorBox: {
  
      backgroundColor: "#FEE2E2",
  
      padding: 12,
  
      borderRadius: 10,
  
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
  
      padding: 12,
  
      borderWidth: 1,
  
      borderColor:
        Theme.colors.primary,
  
      borderRadius: 10,
  
      alignItems: "center",
  
    },
  
    secondaryButtonText: {
  
      color:
        Theme.colors.primary,
  
      fontWeight: "700",
  
    },
  
  });