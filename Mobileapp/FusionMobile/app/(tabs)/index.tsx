import React, {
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

import { getAccount } from "../../services/account.service";

import { Theme } from "../../constants/theme";

// =====================================================
// Account Type
// =====================================================

type Account = {
  account_id: number;
  account_number: string;
  account_name: string | null;
  customer_id: number;
  account_type: string;
  status: string;
  opening_date: string;

  balance: {
    ledger: number;
    available: number;
  };
};

// =====================================================
// Dashboard
// =====================================================

export default function Dashboard() {
  const {
    user,
    token,
    loading: authLoading,
    signOut,
  } = useAuth();

  const [account, setAccount] =
    useState<Account | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [loggingOut, setLoggingOut] =
    useState(false);

  // ===================================================
  // Load Account
  // ===================================================

  const loadAccount = async () => {
    try {
      setError("");

      // -----------------------------------------------
      // Check User
      // -----------------------------------------------

      if (!user) {
        setError(
          "User information is not available."
        );

        return;
      }

      // -----------------------------------------------
      // Check Token
      // -----------------------------------------------

      if (!token) {
        setError(
          "Authentication token is not available."
        );

        return;
      }

      // -----------------------------------------------
      // Check Account
      // -----------------------------------------------

      if (!user.account_id) {
        setError(
          "No account is associated with this user."
        );

        return;
      }

      console.log(
        "Loading account:",
        user.account_id
      );

      // -----------------------------------------------
      // Get Account
      // -----------------------------------------------

      const data =
        await getAccount(
          user.account_id,
          token
        );

      console.log(
        "Account response:",
        data
      );

      setAccount(data);

    } catch (err: any) {
      console.log(
        "ACCOUNT FETCH ERROR:",
        err
      );

      console.log(
        "ACCOUNT ERROR RESPONSE:",
        err?.response?.data
      );

      console.log(
        "ACCOUNT ERROR STATUS:",
        err?.response?.status
      );

      // -----------------------------------------------
      // Handle Errors
      // -----------------------------------------------

      if (
        err?.response?.status === 401
      ) {
        setError(
          "Your session has expired. Please login again."
        );
      } else if (
        err?.response?.status === 404
      ) {
        setError(
          "Account could not be found."
        );
      } else {
        setError(
          "Unable to load account information."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  // ===================================================
  // Initial Load
  // ===================================================

  useEffect(() => {
    if (
      !authLoading &&
      user &&
      token
    ) {
      loadAccount();
    }

  }, [
    authLoading,
    user,
    token,
  ]);

  // ===================================================
  // Pull To Refresh
  // ===================================================

  const refreshAccount = async () => {
    setRefreshing(true);

    try {
      await loadAccount();
    } finally {
      setRefreshing(false);
    }
  };

  // ===================================================
  // Logout
  // ===================================================

  const handleLogout = () => {
    if (loggingOut) {
      return;
    }

    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },

        {
          text: "Logout",
          style: "destructive",

          onPress: async () => {
            try {
              setLoggingOut(true);

              console.log(
                "Logging out..."
              );

              // Clear authentication
              await signOut();

              console.log(
                "Authentication cleared."
              );

              /*
               * IMPORTANT:
               *
               * Replace the current route instead
               * of pushing another logout page.
               *
               * "/" must be your login/index route.
               */
              router.replace("/");

            } catch (error) {
              console.log(
                "LOGOUT ERROR:",
                error
              );

              Alert.alert(
                "Logout Error",
                "Unable to logout. Please try again."
              );

            } finally {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  // ===================================================
  // Authentication Loading
  // ===================================================

  if (authLoading) {
    return (
      <View style={styles.center}>

        <ActivityIndicator
          size="large"
          color={
            Theme.colors.primary
          }
        />

        <Text
          style={
            styles.loadingText
          }
        >
          Checking your session...
        </Text>

      </View>
    );
  }

  // ===================================================
  // Loading Screen
  // ===================================================

  if (loading) {
    return (
      <View style={styles.center}>

        <ActivityIndicator
          size="large"
          color={
            Theme.colors.primary
          }
        />

        <Text
          style={
            styles.loadingText
          }
        >
          Loading your account...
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

        <Text
          style={styles.error}
        >
          {error}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={loadAccount}
        >
          <Text
            style={
              styles.retryButtonText
            }
          >
            Try Again
          </Text>
        </Pressable>

        <Pressable
          style={styles.logoutErrorButton}
          onPress={handleLogout}
          disabled={loggingOut}
        >
          <Text
            style={
              styles.logoutErrorText
            }
          >
            {loggingOut
              ? "Logging out..."
              : "Logout"}
          </Text>
        </Pressable>

      </View>
    );
  }

  // ===================================================
  // Dashboard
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
          onRefresh={
            refreshAccount
          }
        />
      }
    >

      {/* ============================================
          Header
      ============================================= */}

      <View style={styles.header}>

        <View style={styles.greetingContainer}>

          <Text
            style={styles.greeting}
          >
            Welcome back,
          </Text>

          <Text
            style={styles.username}
          >
            {user?.username}
          </Text>

        </View>

        {/* Logout */}

        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,

            pressed &&
              styles.logoutButtonPressed,
          ]}

          onPress={
            handleLogout
          }

          disabled={
            loggingOut
          }
        >

          {loggingOut ? (

            <ActivityIndicator
              size="small"
              color={
                Theme.colors.error
              }
            />

          ) : (

            <Text
              style={
                styles.logoutText
              }
            >
              Logout
            </Text>

          )}

        </Pressable>

      </View>


      {/* ============================================
          Account Card
      ============================================= */}

      {account && (

        <View
          style={
            styles.accountCard
          }
        >

          <Text
            style={
              styles.accountLabel
            }
          >
            ACCOUNT
          </Text>

          <Text
            style={
              styles.accountNumber
            }
          >
            {account.account_number}
          </Text>

          <Text
            style={
              styles.accountName
            }
          >
            {account.account_name ||
              "Fusion Account"}
          </Text>


          {/* Available Balance */}

          <View
            style={
              styles.balanceSection
            }
          >

            <Text
              style={
                styles.balanceLabel
              }
            >
              Available Balance
            </Text>

            <Text
              style={
                styles.balance
              }
            >
              R{" "}
              {account.balance.available.toFixed(
                2
              )}
            </Text>

          </View>


          {/* Account Information */}

          <View
            style={styles.infoRow}
          >

            <View
              style={
                styles.infoItem
              }
            >

              <Text
                style={
                  styles.infoLabel
                }
              >
                Account Type
              </Text>

              <Text
                style={
                  styles.infoValue
                }
              >
                {account.account_type}
              </Text>

            </View>


            <View
              style={
                styles.infoItem
              }
            >

              <Text
                style={
                  styles.infoLabel
                }
              >
                Status
              </Text>

              <Text
                style={[
                  styles.infoValue,
                  styles.active,
                ]}
              >
                {account.status}
              </Text>

            </View>

          </View>


          {/* Ledger Balance */}

          <View
            style={
              styles.ledgerSection
            }
          >

            <Text
              style={
                styles.ledgerLabel
              }
            >
              Ledger Balance
            </Text>

            <Text
              style={
                styles.ledgerValue
              }
            >
              R{" "}
              {account.balance.ledger.toFixed(
                2
              )}
            </Text>

          </View>

        </View>

      )}


      {/* ============================================
          Transfer Money
      ============================================= */}

      <Pressable
        style={({ pressed }) => [

          styles.transferButton,

          pressed &&
            styles.transferButtonPressed,

        ]}

        onPress={() =>
          router.push(
            "/transfer"
          )
        }
      >

        <View
          style={
            styles.transferContent
          }
        >

          <Text
            style={
              styles.transferButtonTitle
            }
          >
            Transfer Money
          </Text>

          <Text
            style={
              styles.transferButtonSubtitle
            }
          >
            Send money to another Fusion account
          </Text>

        </View>

        <Text
          style={
            styles.transferArrow
          }
        >
          →
        </Text>

      </Pressable>


      {/* ============================================
          Mobile Money
      ============================================= */}

      <Pressable
        style={({ pressed }) => [

          styles.mobileMoneyButton,

          pressed &&
            styles.mobileMoneyButtonPressed,

        ]}

        onPress={() =>
          router.push(
            "/mobile-money"
          )
        }
      >

        <View
          style={
            styles.transferContent
          }
        >

          <Text
            style={
              styles.transferButtonTitle
            }
          >
            Mobile Money
          </Text>

          <Text
            style={
              styles.transferButtonSubtitle
            }
          >
            Manage your M-Pesa wallets
          </Text>

        </View>

        <Text
          style={
            styles.transferArrow
          }
        >
          →
        </Text>

      </Pressable>


      {/* ============================================
          Account Details
      ============================================= */}

      <View
        style={styles.section}
      >

        <Text
          style={
            styles.sectionTitle
          }
        >
          Account Details
        </Text>


        <View
          style={
            styles.detailCard
          }
        >

          {/* Customer ID */}

          <View
            style={
              styles.detailRow
            }
          >

            <Text
              style={
                styles.detailLabel
              }
            >
              Customer ID
            </Text>

            <Text
              style={
                styles.detailValue
              }
            >
              {user?.customer_id}
            </Text>

          </View>


          <View
            style={styles.divider}
          />


          {/* Account ID */}

          <View
            style={
              styles.detailRow
            }
          >

            <Text
              style={
                styles.detailLabel
              }
            >
              Account ID
            </Text>

            <Text
              style={
                styles.detailValue
              }
            >
              {account?.account_id}
            </Text>

          </View>


          <View
            style={styles.divider}
          />


          {/* Account Number */}

          <View
            style={
              styles.detailRow
            }
          >

            <Text
              style={
                styles.detailLabel
              }
            >
              Account Number
            </Text>

            <Text
              style={
                styles.detailValue
              }
            >
              {account?.account_number}
            </Text>

          </View>


          <View
            style={styles.divider}
          />


          {/* Opening Date */}

          <View
            style={
              styles.detailRow
            }
          >

            <Text
              style={
                styles.detailLabel
              }
            >
              Opening Date
            </Text>

            <Text
              style={
                styles.detailValue
              }
            >
              {account?.opening_date}
            </Text>

          </View>

        </View>

      </View>


      {/* ============================================
          Bottom Logout
      ============================================= */}

      <Pressable
        style={({ pressed }) => [

          styles.bottomLogoutButton,

          pressed &&
            styles.logoutButtonPressed,

        ]}

        onPress={
          handleLogout
        }

        disabled={
          loggingOut
        }
      >

        {loggingOut ? (

          <ActivityIndicator
            color={
              Theme.colors.error
            }
          />

        ) : (

          <Text
            style={
              styles.bottomLogoutText
            }
          >
            Logout {user?.username}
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

  center: {
    flex: 1,
    justifyContent:
      "center",
    alignItems:
      "center",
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
    textAlign:
      "center",
    fontSize: 16,
    marginBottom: 20,
  },

  retryButton: {
    backgroundColor:
      Theme.colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 12,
  },

  retryButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  logoutErrorButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor:
      Theme.colors.error,
  },

  logoutErrorText: {
    color:
      Theme.colors.error,
    fontWeight: "700",
  },

  // ===================================================
  // Header
  // ===================================================

  header: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems:
      "center",
    marginBottom: 25,
  },

  greetingContainer: {
    flex: 1,
  },

  greeting: {
    fontSize: 17,
    color:
      Theme.colors.textSecondary,
  },

  username: {
    fontSize: 30,
    fontWeight: "700",
    color:
      Theme.colors.textPrimary,
    marginTop: 3,
  },

  logoutButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
    borderColor:
      Theme.colors.error,
    marginLeft: 10,
  },

  logoutButtonPressed: {
    opacity: 0.6,
  },

  logoutText: {
    fontSize: 13,
    fontWeight: "700",
    color:
      Theme.colors.error,
  },

  // ===================================================
  // Account Card
  // ===================================================

  accountCard: {
    backgroundColor:
      Theme.colors.primary,
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
  },

  accountLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
    opacity: 0.8,
    letterSpacing: 1.5,
  },

  accountNumber: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    marginTop: 8,
    letterSpacing: 1,
  },

  accountName: {
    fontSize: 14,
    color: "#FFFFFF",
    opacity: 0.85,
    marginTop: 5,
  },

  balanceSection: {
    marginTop: 30,
  },

  balanceLabel: {
    fontSize: 13,
    color: "#FFFFFF",
    opacity: 0.8,
  },

  balance: {
    fontSize: 34,
    fontWeight: "700",
    color: "#FFFFFF",
    marginTop: 5,
  },

  infoRow: {
    flexDirection: "row",
    marginTop: 25,
  },

  infoItem: {
    flex: 1,
  },

  infoLabel: {
    fontSize: 12,
    color: "#FFFFFF",
    opacity: 0.7,
    marginBottom: 4,
  },

  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  active: {
    fontWeight: "700",
  },

  ledgerSection: {
    marginTop: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor:
      "rgba(255,255,255,0.2)",
  },

  ledgerLabel: {
    fontSize: 12,
    color: "#FFFFFF",
    opacity: 0.7,
  },

  ledgerValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginTop: 3,
  },

  // ===================================================
  // Transfer
  // ===================================================

  transferButton: {
    backgroundColor:
      Theme.colors.surface,
    borderRadius: 15,
    padding: 18,
    marginBottom: 15,
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems:
      "center",
    borderWidth: 1,
    borderColor:
      Theme.colors.border,
  },

  transferButtonPressed: {
    opacity: 0.7,
  },

  mobileMoneyButton: {
    backgroundColor:
      Theme.colors.surface,
    borderRadius: 15,
    padding: 18,
    marginBottom: 30,
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems:
      "center",
    borderWidth: 1,
    borderColor:
      Theme.colors.border,
  },

  mobileMoneyButtonPressed: {
    opacity: 0.7,
  },

  transferContent: {
    flex: 1,
  },

  transferButtonTitle: {
    fontSize: 17,
    fontWeight: "700",
    color:
      Theme.colors.textPrimary,
  },

  transferButtonSubtitle: {
    fontSize: 13,
    color:
      Theme.colors.textSecondary,
    marginTop: 5,
  },

  transferArrow: {
    fontSize: 25,
    fontWeight: "600",
    color:
      Theme.colors.primary,
    marginLeft: 10,
  },

  // ===================================================
  // Sections
  // ===================================================

  section: {
    marginTop: 5,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color:
      Theme.colors.textPrimary,
    marginBottom: 12,
  },

  detailCard: {
    backgroundColor:
      Theme.colors.surface,
    borderRadius: 15,
    padding: 18,
  },

  detailRow: {
    flexDirection: "row",
    justifyContent:
      "space-between",
    alignItems:
      "center",
    paddingVertical: 8,
  },

  detailLabel: {
    fontSize: 14,
    color:
      Theme.colors.textSecondary,
  },

  detailValue: {
    fontSize: 14,
    fontWeight: "600",
    color:
      Theme.colors.textPrimary,
  },

  divider: {
    height: 1,
    backgroundColor:
      Theme.colors.border,
  },

  // ===================================================
  // Bottom Logout
  // ===================================================

  bottomLogoutButton: {
    marginTop: 30,
    marginBottom: 20,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor:
      Theme.colors.error,
    backgroundColor:
      Theme.colors.surface,
  },

  bottomLogoutText: {
    color:
      Theme.colors.error,
    fontSize: 15,
    fontWeight: "700",
  },

});