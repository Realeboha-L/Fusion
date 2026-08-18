import React, {
    useCallback,
    useEffect,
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
  
  import { router } from "expo-router";
  
  import { useAuth } from "../../context/AuthContext";
  
  import mobileMoneyService, {
    MobileMoneyWallet,
  } from "../../services/mobile-money.service";
  
  import { Theme } from "../../constants/theme";
  
  
  // =====================================================
  // Mobile Money Screen
  // =====================================================
  
  export default function MobileMoneyScreen() {
  
    const {
      user,
      token,
    } = useAuth();
  
  
    // ===================================================
    // State
    // ===================================================
  
    const [
      wallets,
      setWallets,
    ] = useState<MobileMoneyWallet[]>([]);
  
  
    const [
      loading,
      setLoading,
    ] = useState(true);
  
  
    const [
      refreshing,
      setRefreshing,
    ] = useState(false);
  
  
    const [
      error,
      setError,
    ] = useState("");
  
  
    const [
      actionLoading,
      setActionLoading,
    ] = useState<number | null>(null);
  
  
    // ===================================================
    // Load Wallets
    // ===================================================
  
    const loadWallets = useCallback(
      async () => {
  
        try {
  
          setError("");
  
  
          // ---------------------------------------------
          // Check authentication
          // ---------------------------------------------
  
          if (!user) {
  
            setError(
              "User information is not available."
            );
  
            return;
          }
  
  
          if (!token) {
  
            setError(
              "Authentication token is not available."
            );
  
            return;
          }
  
  
          // ---------------------------------------------
          // Customer ID
          // ---------------------------------------------
  
          if (!user.customer_id) {
  
            setError(
              "Customer information is not available."
            );
  
            return;
          }
  
  
          console.log(
            "Loading mobile money wallets..."
          );
  
  
          // ---------------------------------------------
          // Get wallets
          // ---------------------------------------------
  
          const response =
            await mobileMoneyService.getCustomerWallets(
              user.customer_id
            );
  
  
          console.log(
            "Mobile money response:",
            response
          );
  
  
          setWallets(
            response.wallets || []
          );
  
  
        } catch (err: any) {
  
          console.log(
            "MOBILE MONEY ERROR:",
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
  
  
          if (
            err?.response?.status === 401
          ) {
  
            setError(
              "Your session has expired. Please login again."
            );
  
          } else {
  
            setError(
              err?.response?.data?.error ||
              "Unable to load your mobile money wallets."
            );
  
          }
  
  
        } finally {
  
          setLoading(false);
  
        }
  
      },
      [user, token]
    );
  
  
    // ===================================================
    // Initial Load
    // ===================================================
  
    useEffect(() => {
  
      loadWallets();
  
    }, [loadWallets]);
  
  
    // ===================================================
    // Refresh
    // ===================================================
  
    const refreshWallets = async () => {
  
      setRefreshing(true);
  
      await loadWallets();
  
      setRefreshing(false);
  
    };
  
  
    // ===================================================
    // Set Default
    // ===================================================
  
    const handleSetDefault = async (
      wallet: MobileMoneyWallet
    ) => {
  
      if (wallet.default) {
        return;
      }
  
  
      try {
  
        setActionLoading(
          wallet.wallet_id
        );
  
  
        await mobileMoneyService.setDefaultWallet(
          wallet.wallet_id
        );
  
  
        await loadWallets();
  
  
        Alert.alert(
          "Default Wallet",
          "Your default wallet has been updated."
        );
  
  
      } catch (err: any) {
  
        console.log(
          "SET DEFAULT ERROR:",
          err?.response?.data
        );
  
  
        Alert.alert(
          "Error",
          err?.response?.data?.error ||
          "Unable to set default wallet."
        );
  
  
      } finally {
  
        setActionLoading(null);
  
      }
  
    };
  
  
    // ===================================================
    // Activate / Deactivate
    // ===================================================
  
    const handleToggleWallet = async (
      wallet: MobileMoneyWallet
    ) => {
  
      try {
  
        setActionLoading(
          wallet.wallet_id
        );
  
  
        if (wallet.active) {
  
          await mobileMoneyService.deactivateWallet(
            wallet.wallet_id
          );
  
        } else {
  
          await mobileMoneyService.activateWallet(
            wallet.wallet_id
          );
  
        }
  
  
        await loadWallets();
  
  
      } catch (err: any) {
  
        console.log(
          "WALLET STATUS ERROR:",
          err?.response?.data
        );
  
  
        Alert.alert(
          "Error",
          err?.response?.data?.error ||
          "Unable to update wallet status."
        );
  
  
      } finally {
  
        setActionLoading(null);
  
      }
  
    };
  
  
    // ===================================================
    // Delete Wallet
    // ===================================================
  
    const handleDeleteWallet = (
      wallet: MobileMoneyWallet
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
  
                setActionLoading(
                  wallet.wallet_id
                );
  
  
                await mobileMoneyService.deleteWallet(
                  wallet.wallet_id
                );
  
  
                await loadWallets();
  
  
                Alert.alert(
                  "Wallet Removed",
                  "The wallet has been removed successfully."
                );
  
  
              } catch (err: any) {
  
                console.log(
                  "DELETE WALLET ERROR:",
                  err?.response?.data
                );
  
  
                Alert.alert(
                  "Error",
                  err?.response?.data?.error ||
                  "Unable to delete wallet."
                );
  
  
              } finally {
  
                setActionLoading(null);
  
              }
  
            },
  
          },
  
        ]
  
      );
  
    };
  
  
    // ===================================================
    // Loading Screen
    // ===================================================
  
    if (loading) {
  
      return (
  
        <View style={styles.center}>
  
          <ActivityIndicator
            size="large"
            color={Theme.colors.primary}
          />
  
          <Text style={styles.loadingText}>
            Loading mobile money...
          </Text>
  
        </View>
  
      );
  
    }
  
  
    // ===================================================
    // Error Screen
    // ===================================================
  
    if (error) {
  
      return (
  
        <View style={styles.center}>
  
          <Text style={styles.error}>
            {error}
          </Text>
  
  
          <Pressable
            style={styles.retryButton}
            onPress={loadWallets}
          >
  
            <Text style={styles.retryText}>
              Try Again
            </Text>
  
          </Pressable>
  
        </View>
  
      );
  
    }
  
  
    // ===================================================
    // Main Screen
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
              Mobile Money
            </Text>
  
            <Text style={styles.subtitle}>
              Manage your mobile money
            </Text>
  
          </View>
  
        </View>
  
  
        {/* ==========================================
            Wallet Section
        =========================================== */}
  
        <View style={styles.sectionHeader}>
  
          <View>
  
            <Text style={styles.sectionTitle}>
              Your Wallets
            </Text>
  
            <Text style={styles.sectionSubtitle}>
              Linked mobile money accounts
            </Text>
  
          </View>
  
  
          <Pressable
            style={styles.addButton}
            onPress={() =>
              router.push("/link-wallet")
            }
          >
  
            <Text style={styles.addButtonText}>
              + Add
            </Text>
  
          </Pressable>
  
        </View>
  
  
        {/* ==========================================
            No Wallets
        =========================================== */}
  
        {wallets.length === 0 && (
  
          <View style={styles.emptyCard}>
  
            <Text style={styles.emptyTitle}>
              No Mobile Money Wallets
            </Text>
  
            <Text style={styles.emptyText}>
              You have not linked a mobile money wallet
              to your Fusion account yet.
            </Text>
  
  
            <Pressable
              style={styles.primaryButton}
              onPress={() =>
                router.push("/link-wallet")
              }
            >
  
              <Text style={styles.primaryButtonText}>
                Link Wallet
              </Text>
  
            </Pressable>
  
          </View>
  
        )}
  
  
        {/* ==========================================
            Wallet Cards
        =========================================== */}
  
        {wallets.map((wallet) => (
  
          <View
            key={wallet.wallet_id}
            style={styles.walletCard}
          >
  
            {/* ----------------------------------------
                Wallet Header
            ----------------------------------------- */}
  
            <View style={styles.walletHeader}>
  
              <View>
  
                <Text style={styles.provider}>
                  {wallet.provider}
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
  
  
            {/* ----------------------------------------
                Wallet Name
            ----------------------------------------- */}
  
            {wallet.wallet_name ? (
  
              <Text style={styles.walletName}>
                {wallet.wallet_name}
              </Text>
  
            ) : null}
  
  
            {/* ----------------------------------------
                Status
            ----------------------------------------- */}
  
            <View style={styles.statusRow}>
  
              <Text style={styles.statusLabel}>
                Status
              </Text>
  
  
              <Text
                style={[
                  styles.statusValue,
                  wallet.active
                    ? styles.active
                    : styles.inactive,
                ]}
              >
  
                {wallet.active
                  ? "Active"
                  : "Inactive"}
  
              </Text>
  
            </View>
  
  
            <View style={styles.statusRow}>
  
              <Text style={styles.statusLabel}>
                Verification
              </Text>
  
  
              <Text style={styles.statusValue}>
                {wallet.status}
              </Text>
  
            </View>
  
  
            {/* ----------------------------------------
                Actions
            ----------------------------------------- */}
  
            <View style={styles.actions}>
  
              <Pressable
  
                style={styles.actionButton}
  
                onPress={() =>
                  handleSetDefault(wallet)
                }
  
                disabled={
                  actionLoading ===
                  wallet.wallet_id ||
                  wallet.default
                }
  
              >
  
                <Text
                  style={[
                    styles.actionText,
                    wallet.default &&
                      styles.disabledText,
                  ]}
                >
  
                  {wallet.default
                    ? "Default"
                    : "Set Default"}
  
                </Text>
  
              </Pressable>
  
  
              <Pressable
  
                style={styles.actionButton}
  
                onPress={() =>
                  handleToggleWallet(wallet)
                }
  
                disabled={
                  actionLoading ===
                  wallet.wallet_id
                }
  
              >
  
                <Text style={styles.actionText}>
  
                  {wallet.active
                    ? "Deactivate"
                    : "Activate"}
  
                </Text>
  
              </Pressable>
  
  
              <Pressable
  
                style={[
                  styles.actionButton,
                  styles.deleteButton,
                ]}
  
                onPress={() =>
                  handleDeleteWallet(wallet)
                }
  
                disabled={
                  actionLoading ===
                  wallet.wallet_id
                }
  
              >
  
                {actionLoading ===
                wallet.wallet_id ? (
  
                  <ActivityIndicator
                    size="small"
                    color={
                      Theme.colors.primary
                    }
                  />
  
                ) : (
  
                  <Text
                    style={styles.deleteText}
                  >
                    Delete
                  </Text>
  
                )}
  
              </Pressable>
  
            </View>
  
          </View>
  
        ))}
  
  
        {/* ==========================================
            Services
        =========================================== */}
  
        <View style={styles.servicesSection}>
  
          <Text style={styles.sectionTitle}>
            Mobile Money Services
          </Text>
  
  
          <Text style={styles.sectionSubtitle}>
            Use your linked wallet
          </Text>
  
  
          {/* Deposit */}
  
          <Pressable
            style={styles.serviceCard}
            onPress={() =>
              router.push("/mobile-money-deposit")
            }
          >
  
            <View>
  
              <Text style={styles.serviceTitle}>
                Deposit Money
              </Text>
  
              <Text style={styles.serviceText}>
                Move money from M-Pesa into your
                Fusion account
              </Text>
  
            </View>
  
  
            <Text style={styles.serviceArrow}>
              →
            </Text>
  
          </Pressable>
  
  
          {/* Withdrawal */}
  
          <Pressable
            style={styles.serviceCard}
            onPress={() =>
              router.push("/mobile-money-withdraw")
            }
          >
  
            <View>
  
              <Text style={styles.serviceTitle}>
                Withdraw Money
              </Text>
  
              <Text style={styles.serviceText}>
                Send money from Fusion to M-Pesa
              </Text>
  
            </View>
  
  
            <Text style={styles.serviceArrow}>
              →
            </Text>
  
          </Pressable>
  
  
          {/* Airtime */}
  
          <Pressable
            style={styles.serviceCard}
            onPress={() =>
              router.push("/airtime")
            }
          >
  
            <View>
  
              <Text style={styles.serviceTitle}>
                Buy Airtime
              </Text>
  
              <Text style={styles.serviceText}>
                Purchase airtime using your wallet
              </Text>
  
            </View>
  
  
            <Text style={styles.serviceArrow}>
              →
            </Text>
  
          </Pressable>
  
  
          {/* Bills */}
  
          <Pressable
            style={styles.serviceCard}
            onPress={() =>
              router.push("/bill-payments")
            }
          >
  
            <View>
  
              <Text style={styles.serviceTitle}>
                Pay Bills
              </Text>
  
              <Text style={styles.serviceText}>
                Pay supported bills using mobile money
              </Text>
  
            </View>
  
  
            <Text style={styles.serviceArrow}>
              →
            </Text>
  
          </Pressable>
  
        </View>
  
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
  
      padding: 30,
  
      backgroundColor:
        Theme.colors.background,
  
    },
  
  
    loadingText: {
  
      marginTop: 15,
  
      fontSize: 16,
  
      color:
        Theme.colors.textSecondary,
  
    },
  
  
    error: {
  
      color:
        Theme.colors.error,
  
      textAlign: "center",
  
      fontSize: 16,
  
      marginBottom: 20,
  
    },
  
  
    retryButton: {
  
      backgroundColor:
        Theme.colors.primary,
  
      paddingHorizontal: 25,
  
      paddingVertical: 12,
  
      borderRadius: 10,
  
    },
  
  
    retryText: {
  
      color: "#FFFFFF",
  
      fontWeight: "700",
  
    },
  
  
    // =================================================
    // Header
    // =================================================
  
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
  
  
    // =================================================
    // Section
    // =================================================
  
    sectionHeader: {
  
      flexDirection: "row",
  
      justifyContent: "space-between",
  
      alignItems: "center",
  
      marginBottom: 15,
  
    },
  
  
    sectionTitle: {
  
      fontSize: 20,
  
      fontWeight: "700",
  
      color:
        Theme.colors.textPrimary,
  
    },
  
  
    sectionSubtitle: {
  
      fontSize: 13,
  
      color:
        Theme.colors.textSecondary,
  
      marginTop: 4,
  
    },
  
  
    addButton: {
  
      backgroundColor:
        Theme.colors.primary,
  
      paddingHorizontal: 16,
  
      paddingVertical: 9,
  
      borderRadius: 10,
  
    },
  
  
    addButtonText: {
  
      color: "#FFFFFF",
  
      fontWeight: "700",
  
      fontSize: 14,
  
    },
  
  
    // =================================================
    // Empty
    // =================================================
  
    emptyCard: {
  
      backgroundColor:
        Theme.colors.surface,
  
      borderRadius: 15,
  
      padding: 25,
  
      alignItems: "center",
  
      borderWidth: 1,
  
      borderColor:
        Theme.colors.border,
  
      marginBottom: 30,
  
    },
  
  
    emptyTitle: {
  
      fontSize: 18,
  
      fontWeight: "700",
  
      color:
        Theme.colors.textPrimary,
  
      marginBottom: 8,
  
    },
  
  
    emptyText: {
  
      fontSize: 14,
  
      color:
        Theme.colors.textSecondary,
  
      textAlign: "center",
  
      lineHeight: 20,
  
      marginBottom: 20,
  
    },
  
  
    primaryButton: {
  
      backgroundColor:
        Theme.colors.primary,
  
      paddingHorizontal: 25,
  
      paddingVertical: 13,
  
      borderRadius: 10,
  
    },
  
  
    primaryButtonText: {
  
      color: "#FFFFFF",
  
      fontWeight: "700",
  
    },
  
  
    // =================================================
    // Wallet
    // =================================================
  
    walletCard: {
  
      backgroundColor:
        Theme.colors.surface,
  
      borderRadius: 16,
  
      padding: 18,
  
      marginBottom: 15,
  
      borderWidth: 1,
  
      borderColor:
        Theme.colors.border,
  
    },
  
  
    walletHeader: {
  
      flexDirection: "row",
  
      justifyContent: "space-between",
  
      alignItems: "center",
  
    },
  
  
    provider: {
  
      fontSize: 17,
  
      fontWeight: "700",
  
      color:
        Theme.colors.textPrimary,
  
    },
  
  
    phone: {
  
      fontSize: 15,
  
      color:
        Theme.colors.textSecondary,
  
      marginTop: 4,
  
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
  
  
    walletName: {
  
      fontSize: 14,
  
      fontWeight: "600",
  
      color:
        Theme.colors.textPrimary,
  
      marginTop: 15,
  
    },
  
  
    statusRow: {
  
      flexDirection: "row",
  
      justifyContent: "space-between",
  
      paddingVertical: 8,
  
      borderBottomWidth: 1,
  
      borderBottomColor:
        Theme.colors.border,
  
    },
  
  
    statusLabel: {
  
      fontSize: 14,
  
      color:
        Theme.colors.textSecondary,
  
    },
  
  
    statusValue: {
  
      fontSize: 14,
  
      fontWeight: "600",
  
      color:
        Theme.colors.textPrimary,
  
    },
  
  
    active: {
  
      color: "#16A34A",
  
    },
  
  
    inactive: {
  
      color: Theme.colors.error,
  
    },
  
  
    actions: {
  
      flexDirection: "row",
  
      marginTop: 15,
  
      gap: 8,
  
    },
  
  
    actionButton: {
  
      flex: 1,
  
      borderWidth: 1,
  
      borderColor:
        Theme.colors.border,
  
      borderRadius: 9,
  
      paddingVertical: 10,
  
      alignItems: "center",
  
    },
  
  
    actionText: {
  
      color:
        Theme.colors.primary,
  
      fontSize: 12,
  
      fontWeight: "700",
  
    },
  
  
    disabledText: {
  
      color:
        Theme.colors.textSecondary,
  
    },
  
  
    deleteButton: {
  
      borderColor:
        Theme.colors.error,
  
    },
  
  
    deleteText: {
  
      color:
        Theme.colors.error,
  
      fontSize: 12,
  
      fontWeight: "700",
  
    },
  
  
    // =================================================
    // Services
    // =================================================
  
    servicesSection: {
  
      marginTop: 20,
  
    },
  
  
    serviceCard: {
  
      backgroundColor:
        Theme.colors.surface,
  
      borderRadius: 15,
  
      padding: 18,
  
      marginTop: 12,
  
      flexDirection: "row",
  
      justifyContent: "space-between",
  
      alignItems: "center",
  
      borderWidth: 1,
  
      borderColor:
        Theme.colors.border,
  
    },
  
  
    serviceTitle: {
  
      fontSize: 16,
  
      fontWeight: "700",
  
      color:
        Theme.colors.textPrimary,
  
    },
  
  
    serviceText: {
  
      fontSize: 13,
  
      color:
        Theme.colors.textSecondary,
  
      marginTop: 5,
  
      maxWidth: 280,
  
      lineHeight: 18,
  
    },
  
  
    serviceArrow: {
  
      fontSize: 24,
  
      color:
        Theme.colors.primary,
  
      marginLeft: 10,
  
    },
  
  });