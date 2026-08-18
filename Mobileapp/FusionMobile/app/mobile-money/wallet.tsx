import React, {
    useCallback,
    useState,
  } from "react";
  
  import {
    View,
    Text,
    StyleSheet,
    ActivityIndicator,
    ScrollView,
    RefreshControl,
    Pressable,
    Alert,
  } from "react-native";
  
  import {
    router,
    useFocusEffect,
  } from "expo-router";
  
  import {
    Wallet,
  } from "../../services/mpesa.service";
  
  import mpesaService from "../../services/mpesa.service";
  
  import { useAuth } from "../../context/AuthContext";
  
  import { Theme } from "../../constants/theme";
  
  
  // =====================================================
  // My Wallets
  // =====================================================
  
  export default function WalletsScreen() {
  
    const {
      user,
    } = useAuth();
  
  
    const [wallets, setWallets] =
      useState<Wallet[]>([]);
  
    const [loading, setLoading] =
      useState(true);
  
    const [refreshing, setRefreshing] =
      useState(false);
  
    const [error, setError] =
      useState("");
  
  
    // ===================================================
    // Load Wallets
    // ===================================================
  
    const loadWallets = async () => {
  
      try {
  
        setError("");
  
        if (!user?.customer_id) {
  
          setError(
            "Customer information is not available."
          );
  
          return;
        }
  
  
        const data =
          await mpesaService.getCustomerWallets(
            Number(user.customer_id)
          );
  
  
        setWallets(data);
  
      } catch (err: any) {
  
        console.log(
          "WALLET FETCH ERROR:",
          err
        );
  
        console.log(
          "WALLET ERROR RESPONSE:",
          err?.response?.data
        );
  
  
        setError(
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Unable to load your wallets."
        );
  
      } finally {
  
        setLoading(false);
  
      }
  
    };
  
  
    // ===================================================
    // Reload when screen receives focus
    // ===================================================
  
    useFocusEffect(
      useCallback(() => {
  
        loadWallets();
  
      }, [user])
    );
  
  
    // ===================================================
    // Refresh
    // ===================================================
  
    const refreshWallets = async () => {
  
      setRefreshing(true);
  
      await loadWallets();
  
      setRefreshing(false);
  
    };
  
  
    // ===================================================
    // Delete Wallet
    // ===================================================
  
    const handleDelete = (
      wallet: Wallet
    ) => {
  
      Alert.alert(
  
        "Delete Wallet",
  
        `Are you sure you want to remove ${wallet.phone_number}?`,
  
        [
  
          {
            text: "Cancel",
            style: "cancel",
          },
  
          {
            text: "Delete",
            style: "destructive",
  
            onPress: async () => {
  
              try {
  
                await mpesaService.deleteWallet(
                  wallet.wallet_id
                );
  
                await loadWallets();
  
              } catch (err: any) {
  
                Alert.alert(
                  "Error",
                  err?.response?.data?.error ||
                  "Unable to delete wallet."
                );
  
              }
  
            },
  
          },
  
        ]
  
      );
  
    };
  
  
    // ===================================================
    // Loading
    // ===================================================
  
    if (loading) {
  
      return (
  
        <View style={styles.center}>
  
          <ActivityIndicator
            size="large"
            color={Theme.colors.primary}
          />
  
          <Text style={styles.loadingText}>
            Loading wallets...
          </Text>
  
        </View>
  
      );
  
    }
  
  
    // ===================================================
    // Screen
    // ===================================================
  
    return (
  
      <ScrollView
  
        style={styles.container}
  
        contentContainerStyle={
          styles.content
        }
  
        refreshControl={
  
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshWallets}
          />
  
        }
  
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
              My Wallets
            </Text>
  
            <Text style={styles.subtitle}>
              Manage your mobile money wallets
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
  
  
        {/* No wallets */}
  
        {wallets.length === 0 ? (
  
          <View style={styles.emptyCard}>
  
            <Text style={styles.emptyTitle}>
              No wallets linked
            </Text>
  
            <Text style={styles.emptyText}>
              Link an M-Pesa wallet to use mobile money services.
            </Text>
  
            <Pressable
  
              style={styles.primaryButton}
  
              onPress={() =>
                Alert.alert(
                  "Coming next",
                  "We will add the wallet linking screen next."
                )
              }
  
            >
  
              <Text style={styles.buttonText}>
                Link Wallet
              </Text>
  
            </Pressable>
  
          </View>
  
        ) : (
  
          wallets.map((wallet) => (
  
            <View
              key={wallet.wallet_id}
              style={styles.walletCard}
            >
  
              <View style={styles.walletHeader}>
  
                <View>
  
                  <Text style={styles.walletName}>
  
                    {wallet.wallet_name ||
                      "Mobile Money Wallet"}
  
                  </Text>
  
                  <Text style={styles.phone}>
  
                    {wallet.phone_number}
  
                  </Text>
  
                </View>
  
  
                {wallet.default && (
  
                  <View style={styles.defaultBadge}>
  
                    <Text style={styles.defaultText}>
                      DEFAULT
                    </Text>
  
                  </View>
  
                )}
  
              </View>
  
  
              <View style={styles.divider} />
  
  
              <View style={styles.row}>
  
                <Text style={styles.label}>
                  Provider
                </Text>
  
                <Text style={styles.value}>
                  {wallet.provider}
                </Text>
  
              </View>
  
  
              <View style={styles.row}>
  
                <Text style={styles.label}>
                  Status
                </Text>
  
                <Text style={styles.value}>
                  {wallet.status}
                </Text>
  
              </View>
  
  
              <View style={styles.row}>
  
                <Text style={styles.label}>
                  Active
                </Text>
  
                <Text style={styles.value}>
                  {wallet.active
                    ? "Yes"
                    : "No"}
                </Text>
  
              </View>
  
  
              {!wallet.default && (
  
                <Pressable
  
                  style={styles.secondaryButton}
  
                  onPress={async () => {
  
                    try {
  
                      await mpesaService
                        .setDefaultWallet(
                          wallet.wallet_id
                        );
  
                      await loadWallets();
  
                    } catch (err: any) {
  
                      Alert.alert(
                        "Error",
                        err?.response?.data?.error ||
                        "Unable to set default wallet."
                      );
  
                    }
  
                  }}
  
                >
  
                  <Text
                    style={
                      styles.secondaryButtonText
                    }
                  >
                    Set as Default
                  </Text>
  
                </Pressable>
  
              )}
  
  
              <Pressable
  
                style={styles.deleteButton}
  
                onPress={() =>
                  handleDelete(wallet)
                }
  
              >
  
                <Text
                  style={styles.deleteText}
                >
                  Remove Wallet
                </Text>
  
              </Pressable>
  
            </View>
  
          ))
  
        )}
  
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
  
    center: {
  
      flex: 1,
  
      justifyContent: "center",
  
      alignItems: "center",
  
      backgroundColor:
        Theme.colors.background,
  
    },
  
    loadingText: {
  
      marginTop: 15,
  
      color:
        Theme.colors.textSecondary,
  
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
  
    errorBox: {
  
      backgroundColor: "#FEE2E2",
  
      padding: 14,
  
      borderRadius: 10,
  
      marginBottom: 20,
  
    },
  
    errorText: {
  
      color:
        Theme.colors.error,
  
    },
  
    emptyCard: {
  
      backgroundColor:
        Theme.colors.surface,
  
      padding: 25,
  
      borderRadius: 15,
  
      alignItems: "center",
  
    },
  
    emptyTitle: {
  
      fontSize: 20,
  
      fontWeight: "700",
  
      color:
        Theme.colors.textPrimary,
  
    },
  
    emptyText: {
  
      marginTop: 8,
  
      textAlign: "center",
  
      color:
        Theme.colors.textSecondary,
  
      lineHeight: 20,
  
    },
  
    walletCard: {
  
      backgroundColor:
        Theme.colors.surface,
  
      borderRadius: 16,
  
      padding: 18,
  
      marginBottom: 18,
  
      borderWidth: 1,
  
      borderColor:
        Theme.colors.border,
  
    },
  
    walletHeader: {
  
      flexDirection: "row",
  
      justifyContent: "space-between",
  
      alignItems: "center",
  
    },
  
    walletName: {
  
      fontSize: 18,
  
      fontWeight: "700",
  
      color:
        Theme.colors.textPrimary,
  
    },
  
    phone: {
  
      marginTop: 5,
  
      fontSize: 15,
  
      color:
        Theme.colors.textSecondary,
  
    },
  
    defaultBadge: {
  
      backgroundColor:
        Theme.colors.primary,
  
      paddingHorizontal: 9,
  
      paddingVertical: 5,
  
      borderRadius: 8,
  
    },
  
    defaultText: {
  
      color: "#FFFFFF",
  
      fontSize: 10,
  
      fontWeight: "700",
  
    },
  
    divider: {
  
      height: 1,
  
      backgroundColor:
        Theme.colors.border,
  
      marginVertical: 15,
  
    },
  
    row: {
  
      flexDirection: "row",
  
      justifyContent: "space-between",
  
      paddingVertical: 6,
  
    },
  
    label: {
  
      color:
        Theme.colors.textSecondary,
  
    },
  
    value: {
  
      color:
        Theme.colors.textPrimary,
  
      fontWeight: "600",
  
    },
  
    primaryButton: {
  
      marginTop: 20,
  
      backgroundColor:
        Theme.colors.primary,
  
      paddingVertical: 14,
  
      paddingHorizontal: 25,
  
      borderRadius: 10,
  
    },
  
    buttonText: {
  
      color: "#FFFFFF",
  
      fontWeight: "700",
  
    },
  
    secondaryButton: {
  
      marginTop: 15,
  
      paddingVertical: 12,
  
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
  
    deleteButton: {
  
      marginTop: 10,
  
      paddingVertical: 12,
  
      alignItems: "center",
  
    },
  
    deleteText: {
  
      color:
        Theme.colors.error,
  
      fontWeight: "600",
  
    },
  
  });