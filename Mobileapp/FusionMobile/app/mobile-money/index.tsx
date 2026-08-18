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
  TextInput,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from "react-native";

import { router } from "expo-router";

import { useAuth } from "../../context/AuthContext";

import mpesaService, {
  Wallet,
  MobileMoneyProvider,
} from "../../services/mpesa.service";

import { Theme } from "../../constants/theme";

// =====================================================
// Screen
// =====================================================

export default function MobileMoneyScreen() {
  const { user } = useAuth();

  // ===================================================
  // Wallets
  // ===================================================

  const [wallets, setWallets] = useState<Wallet[]>([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  // ===================================================
  // Providers
  // ===================================================

  const [providers, setProviders] = useState<
    MobileMoneyProvider[]
  >([]);

  const [providersLoading, setProvidersLoading] =
    useState(false);

  // ===================================================
  // Link Wallet
  // ===================================================

  const [showLinkWallet, setShowLinkWallet] =
    useState(false);

  const [phoneNumber, setPhoneNumber] =
    useState("");

  const [walletName, setWalletName] =
    useState("");

  const [selectedProvider, setSelectedProvider] =
    useState<MobileMoneyProvider | null>(null);

  const [linking, setLinking] = useState(false);

  // ===================================================
  // Transaction
  // ===================================================

  const [showTransaction, setShowTransaction] =
    useState(false);

  const [transactionType, setTransactionType] =
    useState<"deposit" | "withdraw">("deposit");

  const [selectedWallet, setSelectedWallet] =
    useState<Wallet | null>(null);

  const [amount, setAmount] = useState("");

  const [transactionLoading, setTransactionLoading] =
    useState(false);

  // ===================================================
  // Edit Wallet
  // ===================================================

  const [showEditWallet, setShowEditWallet] =
    useState(false);

  const [editingWallet, setEditingWallet] =
    useState<Wallet | null>(null);

  const [editingName, setEditingName] =
    useState("");

  // ===================================================
  // Load Wallets
  // ===================================================

  const loadWallets = useCallback(async () => {
    try {
      setError("");

      if (!user?.customer_id) {
        setError(
          "Customer information is unavailable."
        );
        return;
      }

      const result =
        await mpesaService.getCustomerWallets(
          user.customer_id
        );

      setWallets(result);
    } catch (err: any) {
      console.log(
        "MOBILE MONEY ERROR:",
        err?.response?.data
      );

      if (err?.response?.status === 401) {
        setError(
          "Your session has expired."
        );
      } else {
        setError(
          err?.response?.data?.error ||
            "Unable to load mobile money wallets."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  // ===================================================
  // Load Providers
  // ===================================================

  const loadProviders = useCallback(async () => {
    try {
      setProvidersLoading(true);

      const result =
        await mpesaService.getProviders();

      setProviders(result);

      // Automatically select first active provider
      if (result.length > 0) {
        setSelectedProvider(result[0]);
      }
    } catch (err: any) {
      console.log(
        "PROVIDER ERROR:",
        err?.response?.data
      );
    } finally {
      setProvidersLoading(false);
    }
  }, []);

  // ===================================================
  // Initial Load
  // ===================================================

  useEffect(() => {
    if (user) {
      loadWallets();
      loadProviders();
    }
  }, [
    user,
    loadWallets,
    loadProviders,
  ]);

  // ===================================================
  // Refresh
  // ===================================================

  const refresh = async () => {
    setRefreshing(true);

    await loadWallets();

    setRefreshing(false);
  };

  // ===================================================
  // Open Link Wallet
  // ===================================================

  const openLinkWallet = () => {
    Keyboard.dismiss();

    if (providers.length === 0) {
      loadProviders();
    }

    setPhoneNumber("");
    setWalletName("");

    if (providers.length > 0) {
      setSelectedProvider(providers[0]);
    }

    setShowLinkWallet(true);
  };

  // ===================================================
  // Link Wallet
  // ===================================================

  const handleLinkWallet = async () => {
    if (!user?.customer_id) {
      Alert.alert(
        "Error",
        "Customer information is unavailable."
      );
      return;
    }

    if (!phoneNumber.trim()) {
      Alert.alert(
        "Phone Number Required",
        "Please enter your M-Pesa phone number."
      );
      return;
    }

    if (!selectedProvider) {
      Alert.alert(
        "Provider Required",
        "Please select a mobile money provider."
      );
      return;
    }

    try {
      setLinking(true);

      Keyboard.dismiss();

      await mpesaService.linkWallet({
        customer_id: user.customer_id,

        provider_id:
          selectedProvider.provider_id,

        phone_number:
          phoneNumber.trim(),

        wallet_name:
          walletName.trim() ||
          undefined,

        is_default:
          wallets.length === 0,
      });

      setPhoneNumber("");
      setWalletName("");
      setShowLinkWallet(false);

      await loadWallets();

      Alert.alert(
        "Success",
        "Mobile money wallet linked successfully."
      );
    } catch (err: any) {
      console.log(
        "LINK WALLET ERROR:",
        err?.response?.data
      );

      Alert.alert(
        "Unable to Link Wallet",
        err?.response?.data?.error ||
          "Unable to link wallet."
      );
    } finally {
      setLinking(false);
    }
  };

  // ===================================================
  // Set Default
  // ===================================================

  const handleSetDefault = async (
    wallet: Wallet
  ) => {
    try {
      await mpesaService.setDefaultWallet(
        wallet.wallet_id
      );

      await loadWallets();

      Alert.alert(
        "Success",
        "Default wallet updated."
      );
    } catch (err: any) {
      Alert.alert(
        "Error",
        err?.response?.data?.error ||
          "Unable to set default wallet."
      );
    }
  };

  // ===================================================
  // Activate / Deactivate
  // ===================================================

  const handleToggleWallet = async (
    wallet: Wallet
  ) => {
    try {
      if (wallet.active) {
        await mpesaService.deactivateWallet(
          wallet.wallet_id
        );
      } else {
        await mpesaService.activateWallet(
          wallet.wallet_id
        );
      }

      await loadWallets();
    } catch (err: any) {
      Alert.alert(
        "Error",
        err?.response?.data?.error ||
          "Unable to update wallet status."
      );
    }
  };

  // ===================================================
  // Delete Wallet
  // ===================================================

  const handleDeleteWallet = (
    wallet: Wallet
  ) => {
    Alert.alert(
      "Delete Wallet",
      `Remove ${wallet.phone_number} from your account?`,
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
  // Edit Wallet
  // ===================================================

  const openEditWallet = (
    wallet: Wallet
  ) => {
    setEditingWallet(wallet);

    setEditingName(
      wallet.wallet_name || ""
    );

    setShowEditWallet(true);
  };

  const handleUpdateWallet = async () => {
    if (!editingWallet) {
      return;
    }

    try {
      await mpesaService.updateWallet(
        editingWallet.wallet_id,
        {
          wallet_name:
            editingName.trim(),
        }
      );

      setShowEditWallet(false);
      setEditingWallet(null);

      await loadWallets();
    } catch (err: any) {
      Alert.alert(
        "Error",
        err?.response?.data?.error ||
          "Unable to update wallet."
      );
    }
  };

  // ===================================================
  // Open Transaction
  // ===================================================

  const openTransaction = (
    wallet: Wallet,
    type: "deposit" | "withdraw"
  ) => {
    // IMPORTANT:
    // This does NOT use router.push().
    // Therefore it cannot cause an Expo Router
    // "Unmatched Route" error.

    Keyboard.dismiss();

    setSelectedWallet(wallet);

    setTransactionType(type);

    setAmount("");

    setShowTransaction(true);
  };

  // ===================================================
  // Perform Transaction
  // ===================================================

  const handleTransaction = async () => {
    if (!selectedWallet) {
      return;
    }

    if (!user?.account_id) {
      Alert.alert(
        "Error",
        "Your Fusion account could not be found."
      );
      return;
    }

    const numericAmount =
      Number(amount);

    if (
      !amount.trim() ||
      Number.isNaN(numericAmount) ||
      numericAmount <= 0
    ) {
      Alert.alert(
        "Invalid Amount",
        "Please enter a valid amount."
      );
      return;
    }

    try {
      setTransactionLoading(true);

      Keyboard.dismiss();

      if (
        transactionType === "deposit"
      ) {
        await mpesaService.deposit({
          account_id:
            user.account_id,

          wallet_id:
            selectedWallet.wallet_id,

          amount:
            numericAmount,

          narration:
            "M-Pesa deposit",
        });
      } else {
        await mpesaService.withdraw({
          account_id:
            user.account_id,

          wallet_id:
            selectedWallet.wallet_id,

          amount:
            numericAmount,

          narration:
            "M-Pesa withdrawal",
        });
      }

      setShowTransaction(false);
      setAmount("");

      Alert.alert(
        "Transaction Successful",
        transactionType === "deposit"
          ? `R${numericAmount.toFixed(
              2
            )} has been deposited into your Fusion account.`
          : `R${numericAmount.toFixed(
              2
            )} has been withdrawn from your Fusion account.`
      );

      // Refresh wallet/account-related data
      await loadWallets();
    } catch (err: any) {
      console.log(
        "M-PESA TRANSACTION ERROR:",
        err?.response?.data
      );

      Alert.alert(
        "Transaction Failed",
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Unable to complete the transaction."
      );
    } finally {
      setTransactionLoading(false);
    }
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
          Loading mobile money...
        </Text>
      </View>
    );
  }

  // ===================================================
  // Screen
  // ===================================================

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={
          styles.content
        }
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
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
              Mobile Money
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

        {/* Wallet Header */}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              My Wallets
            </Text>

            <Text
              style={styles.sectionSubtitle}
            >
              Linked mobile money accounts
            </Text>
          </View>

          <Pressable
            style={styles.addButton}
            onPress={openLinkWallet}
          >
            <Text style={styles.addButtonText}>
              + Add
            </Text>
          </Pressable>
        </View>

        {/* No wallets */}

        {wallets.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              No wallets linked
            </Text>

            <Text style={styles.emptyText}>
              Link your mobile money wallet
              to start using mobile money
              services.
            </Text>

            <Pressable
              style={styles.primaryButton}
              onPress={openLinkWallet}
            >
              <Text
                style={
                  styles.primaryButtonText
                }
              >
                Link Mobile Money Wallet
              </Text>
            </Pressable>
          </View>
        ) : (
          wallets.map((wallet) => (
            <View
              key={wallet.wallet_id}
              style={styles.walletCard}
            >
              <View style={styles.walletTop}>
                <View>
                  <Text
                    style={styles.provider}
                  >
                    {wallet.provider}
                  </Text>

                  <Text
                    style={styles.phone}
                  >
                    {wallet.phone_number}
                  </Text>

                  <Text
                    style={styles.walletName}
                  >
                    {wallet.wallet_name ||
                      "Mobile Money Wallet"}
                  </Text>
                </View>

                {wallet.default ? (
                  <View
                    style={
                      styles.defaultBadge
                    }
                  >
                    <Text
                      style={
                        styles.defaultText
                      }
                    >
                      DEFAULT
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* Status */}

              <View style={styles.statusRow}>
                <Text
                  style={styles.statusLabel}
                >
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
                    ? wallet.status
                    : "Inactive"}
                </Text>
              </View>

              {/* Wallet Actions */}

              <View style={styles.actions}>
                <Pressable
                  style={styles.actionButton}
                  onPress={() =>
                    openEditWallet(wallet)
                  }
                >
                  <Text
                    style={styles.actionText}
                  >
                    Edit
                  </Text>
                </Pressable>

                {!wallet.default ? (
                  <Pressable
                    style={
                      styles.actionButton
                    }
                    onPress={() =>
                      handleSetDefault(
                        wallet
                      )
                    }
                  >
                    <Text
                      style={
                        styles.actionText
                      }
                    >
                      Default
                    </Text>
                  </Pressable>
                ) : null}

                <Pressable
                  style={styles.actionButton}
                  onPress={() =>
                    handleToggleWallet(
                      wallet
                    )
                  }
                >
                  <Text
                    style={styles.actionText}
                  >
                    {wallet.active
                      ? "Deactivate"
                      : "Activate"}
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.deleteButton}
                  onPress={() =>
                    handleDeleteWallet(
                      wallet
                    )
                  }
                >
                  <Text
                    style={styles.deleteText}
                  >
                    Delete
                  </Text>
                </Pressable>
              </View>

              {/* Transactions */}

              {wallet.active ? (
                <View
                  style={
                    styles.transactionActions
                  }
                >
                  <Pressable
                    style={[
                      styles.transactionButton,
                      styles.depositButton,
                    ]}
                    onPress={() =>
                      openTransaction(
                        wallet,
                        "deposit"
                      )
                    }
                  >
                    <Text
                      style={
                        styles.transactionText
                      }
                    >
                      Deposit
                    </Text>
                  </Pressable>

                  <Pressable
                    style={[
                      styles.transactionButton,
                      styles.withdrawButton,
                    ]}
                    onPress={() =>
                      openTransaction(
                        wallet,
                        "withdraw"
                      )
                    }
                  >
                    <Text
                      style={
                        styles.transactionText
                      }
                    >
                      Withdraw
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          ))
        )}
      </ScrollView>

      {/* =================================================
          LINK WALLET MODAL
      ================================================= */}

      <Modal
        visible={showLinkWallet}
        transparent
        animationType="slide"
        onRequestClose={() =>
          setShowLinkWallet(false)
        }
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : "height"
          }
        >
          <View style={styles.modal}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={
                false
              }
            >
              <Text
                style={styles.modalTitle}
              >
                Link Mobile Money Wallet
              </Text>

              <Text
                style={styles.modalSubtitle}
              >
                Enter your wallet details.
              </Text>

              {/* Phone */}

              <Text
                style={styles.inputLabel}
              >
                Phone Number
              </Text>

              <TextInput
                style={styles.input}
                value={phoneNumber}
                onChangeText={
                  setPhoneNumber
                }
                placeholder="e.g. 2665XXXXXXX"
                keyboardType="phone-pad"
                returnKeyType="next"
                placeholderTextColor={
                  Theme.colors.textSecondary
                }
              />

              {/* Wallet Name */}

              <Text
                style={styles.inputLabel}
              >
                Wallet Name
              </Text>

              <TextInput
                style={styles.input}
                value={walletName}
                onChangeText={
                  setWalletName
                }
                placeholder="e.g. My M-Pesa"
                returnKeyType="done"
                onSubmitEditing={() =>
                  Keyboard.dismiss()
                }
                placeholderTextColor={
                  Theme.colors.textSecondary
                }
              />

              {/* Provider */}

              <Text
                style={styles.inputLabel}
              >
                Mobile Money Provider
              </Text>

              {providersLoading ? (
                <ActivityIndicator
                  color={
                    Theme.colors.primary
                  }
                />
              ) : providers.length === 0 ? (
                <Text
                  style={
                    styles.providerError
                  }
                >
                  No active mobile money
                  providers available.
                </Text>
              ) : (
                <View
                  style={
                    styles.providerList
                  }
                >
                  {providers.map(
                    (provider) => (
                      <Pressable
                        key={
                          provider.provider_id
                        }
                        style={[
                          styles.providerOption,
                          selectedProvider
                            ?.provider_id ===
                            provider.provider_id &&
                            styles.providerOptionSelected,
                        ]}
                        onPress={() =>
                          setSelectedProvider(
                            provider
                          )
                        }
                      >
                        <Text
                          style={[
                            styles.providerOptionText,
                            selectedProvider
                              ?.provider_id ===
                              provider.provider_id &&
                              styles.providerOptionTextSelected,
                          ]}
                        >
                          {
                            provider.provider_name
                          }
                        </Text>
                      </Pressable>
                    )
                  )}
                </View>
              )}

              {/* Buttons */}

              <View
                style={styles.modalActions}
              >
                <Pressable
                  style={
                    styles.cancelButton
                  }
                  onPress={() => {
                    Keyboard.dismiss();
                    setShowLinkWallet(
                      false
                    );
                  }}
                >
                  <Text
                    style={
                      styles.cancelText
                    }
                  >
                    Cancel
                  </Text>
                </Pressable>

                <Pressable
                  style={
                    styles.primaryModalButton
                  }
                  onPress={
                    handleLinkWallet
                  }
                  disabled={linking}
                >
                  {linking ? (
                    <ActivityIndicator
                      color="#FFFFFF"
                    />
                  ) : (
                    <Text
                      style={
                        styles.primaryButtonText
                      }
                    >
                      Link Wallet
                    </Text>
                  )}
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* =================================================
          TRANSACTION MODAL
      ================================================= */}

      <Modal
        visible={showTransaction}
        transparent
        animationType="slide"
        onRequestClose={() =>
          setShowTransaction(false)
        }
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : "height"
          }
        >
          <View style={styles.modal}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
            >
              <Text
                style={styles.modalTitle}
              >
                {transactionType ===
                "deposit"
                  ? "Deposit with M-Pesa"
                  : "Withdraw to M-Pesa"}
              </Text>

              {selectedWallet ? (
                <Text
                  style={
                    styles.modalSubtitle
                  }
                >
                  {selectedWallet.provider} •{" "}
                  {
                    selectedWallet.phone_number
                  }
                </Text>
              ) : null}

              <Text
                style={styles.inputLabel}
              >
                Amount
              </Text>

              <View
                style={
                  styles.amountContainer
                }
              >
                <Text
                  style={styles.currency}
                >
                  R
                </Text>

                <TextInput
                  style={
                    styles.amountInput
                  }
                  value={amount}
                  onChangeText={setAmount}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  returnKeyType="done"
                  onSubmitEditing={() =>
                    Keyboard.dismiss()
                  }
                  placeholderTextColor={
                    Theme.colors.textSecondary
                  }
                />
              </View>

              <View
                style={styles.modalActions}
              >
                <Pressable
                  style={
                    styles.cancelButton
                  }
                  onPress={() => {
                    Keyboard.dismiss();
                    setShowTransaction(
                      false
                    );
                  }}
                >
                  <Text
                    style={
                      styles.cancelText
                    }
                  >
                    Cancel
                  </Text>
                </Pressable>

                <Pressable
                  style={
                    styles.primaryModalButton
                  }
                  onPress={
                    handleTransaction
                  }
                  disabled={
                    transactionLoading
                  }
                >
                  {transactionLoading ? (
                    <ActivityIndicator
                      color="#FFFFFF"
                    />
                  ) : (
                    <Text
                      style={
                        styles.primaryButtonText
                      }
                    >
                      {transactionType ===
                      "deposit"
                        ? "Deposit"
                        : "Withdraw"}
                    </Text>
                  )}
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* =================================================
          EDIT WALLET MODAL
      ================================================= */}

      <Modal
        visible={showEditWallet}
        transparent
        animationType="slide"
        onRequestClose={() =>
          setShowEditWallet(false)
        }
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : "height"
          }
        >
          <View style={styles.modal}>
            <Text
              style={styles.modalTitle}
            >
              Edit Wallet
            </Text>

            <Text
              style={styles.inputLabel}
            >
              Wallet Name
            </Text>

            <TextInput
              style={styles.input}
              value={editingName}
              onChangeText={
                setEditingName
              }
              placeholder="Wallet name"
              placeholderTextColor={
                Theme.colors.textSecondary
              }
            />

            <View
              style={styles.modalActions}
            >
              <Pressable
                style={styles.cancelButton}
                onPress={() =>
                  setShowEditWallet(false)
                }
              >
                <Text
                  style={styles.cancelText}
                >
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                style={
                  styles.primaryModalButton
                }
                onPress={
                  handleUpdateWallet
                }
              >
                <Text
                  style={
                    styles.primaryButtonText
                  }
                >
                  Save
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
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
    fontSize: 16,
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
    padding: 12,
    borderRadius: 10,
    marginBottom: 20,
  },

  errorText: {
    color:
      Theme.colors.error,
    fontSize: 14,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: "700",
    color:
      Theme.colors.textPrimary,
  },

  sectionSubtitle: {
    fontSize: 13,
    color:
      Theme.colors.textSecondary,
    marginTop: 3,
  },

  addButton: {
    backgroundColor:
      Theme.colors.primary,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 10,
  },

  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  emptyCard: {
    backgroundColor:
      Theme.colors.surface,
    borderRadius: 15,
    padding: 25,
    alignItems: "center",
    borderWidth: 1,
    borderColor:
      Theme.colors.border,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color:
      Theme.colors.textPrimary,
  },

  emptyText: {
    textAlign: "center",
    marginTop: 8,
    marginBottom: 20,
    color:
      Theme.colors.textSecondary,
    lineHeight: 20,
  },

  primaryButton: {
    backgroundColor:
      Theme.colors.primary,
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 10,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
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

  walletTop: {
    flexDirection: "row",
    justifyContent:
      "space-between",
  },

  provider: {
    fontSize: 14,
    fontWeight: "700",
    color:
      Theme.colors.primary,
  },

  phone: {
    fontSize: 20,
    fontWeight: "700",
    color:
      Theme.colors.textPrimary,
    marginTop: 5,
  },

  walletName: {
    fontSize: 13,
    color:
      Theme.colors.textSecondary,
    marginTop: 4,
  },

  defaultBadge: {
    backgroundColor:
      Theme.colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
    height: 26,
  },

  defaultText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },

  statusRow: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    marginTop: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor:
      Theme.colors.border,
  },

  statusLabel: {
    color:
      Theme.colors.textSecondary,
  },

  statusValue: {
    fontWeight: "700",
  },

  active: {
    color: "#16A34A",
  },

  inactive: {
    color:
      Theme.colors.error,
  },

  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 15,
  },

  actionButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor:
      Theme.colors.background,
  },

  actionText: {
    fontSize: 12,
    fontWeight: "600",
    color:
      Theme.colors.primary,
  },

  deleteButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor:
      "#FEE2E2",
  },

  deleteText: {
    fontSize: 12,
    fontWeight: "600",
    color:
      Theme.colors.error,
  },

  transactionActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 15,
  },

  transactionButton: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },

  depositButton: {
    backgroundColor:
      Theme.colors.primary,
  },

  withdrawButton: {
    backgroundColor:
      "#475569",
  },

  transactionText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor:
      "rgba(0,0,0,0.45)",
  },

  modal: {
    maxHeight: "90%",
    backgroundColor:
      Theme.colors.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 22,
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color:
      Theme.colors.textPrimary,
  },

  modalSubtitle: {
    marginTop: 5,
    marginBottom: 20,
    color:
      Theme.colors.textSecondary,
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color:
      Theme.colors.textPrimary,
    marginBottom: 7,
    marginTop: 12,
  },

  input: {
    borderWidth: 1,
    borderColor:
      Theme.colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color:
      Theme.colors.textPrimary,
    backgroundColor:
      Theme.colors.background,
  },

  providerList: {
    gap: 8,
  },

  providerOption: {
    borderWidth: 1,
    borderColor:
      Theme.colors.border,
    borderRadius: 10,
    paddingVertical: 13,
    paddingHorizontal: 15,
    backgroundColor:
      Theme.colors.background,
  },

  providerOptionSelected: {
    borderColor:
      Theme.colors.primary,
    backgroundColor:
      Theme.colors.primary,
  },

  providerOptionText: {
    color:
      Theme.colors.textPrimary,
    fontWeight: "600",
  },

  providerOptionTextSelected: {
    color: "#FFFFFF",
  },

  providerError: {
    color:
      Theme.colors.error,
    marginTop: 5,
  },

  amountContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor:
      Theme.colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    backgroundColor:
      Theme.colors.background,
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
    paddingVertical: 13,
    fontSize: 20,
    color:
      Theme.colors.textPrimary,
  },

  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 25,
    marginBottom: 10,
  },

  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    backgroundColor:
      Theme.colors.background,
  },

  cancelText: {
    color:
      Theme.colors.textPrimary,
    fontWeight: "600",
  },

  primaryModalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor:
      Theme.colors.primary,
  },
});