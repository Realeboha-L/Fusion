import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  saveToken,
  getToken,
  deleteToken,
  saveUser,
  getUser,
  deleteUser,
} from "../services/storage.service";

import {
  login as loginRequest,
} from "../services/auth.service";

import { router } from "expo-router";

// =====================================================
// User
// =====================================================

type User = {
  user_id: number;
  username: string;
  role: string;
  customer_id: number | null;
  account_id: number | null;
};

// =====================================================
// Context Type
// =====================================================

type AuthContextType = {

  user: User | null;

  token: string | null;

  loading: boolean;

  signIn: (
    email: string,
    password: string
  ) => Promise<void>;

  signOut: () => Promise<void>;

};

// =====================================================
// Context
// =====================================================

const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );

// =====================================================
// Provider
// =====================================================

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {

  const [user, setUser] =
    useState<User | null>(null);

  const [token, setToken] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(true);

  // ===================================================
  // Restore authentication
  // ===================================================

  useEffect(() => {

    loadAuth();

  }, []);

  const loadAuth = async () => {

    try {

      console.log(
        "Restoring authentication..."
      );

      const savedToken =
        await getToken();

      const savedUser =
        await getUser();

      console.log(
        "Saved token:",
        !!savedToken
      );

      console.log(
        "Saved user:",
        savedUser
      );

      if (savedToken && savedUser) {

        setToken(savedToken);

        setUser(savedUser);

      } else {

        // If only one exists,
        // remove both to avoid a broken session.

        await deleteToken();

        await deleteUser();

        setToken(null);

        setUser(null);

      }

    } catch (error) {

      console.log(
        "AUTH RESTORE ERROR:",
        error
      );

      await deleteToken();

      await deleteUser();

      setToken(null);

      setUser(null);

    } finally {

      setLoading(false);

    }

  };

  // ===================================================
  // Sign In
  // ===================================================

  const signIn = async (
    email: string,
    password: string
  ) => {

    const response =
      await loginRequest(
        email,
        password
      );

    const jwt =
      response?.access_token;

    if (!jwt) {

      throw new Error(
        "Login response did not contain an access token."
      );

    }

    const loggedInUser =
      response?.user;

    if (!loggedInUser) {

      throw new Error(
        "Login response did not contain user information."
      );

    }

    // Save authentication

    await saveToken(jwt);

    await saveUser(
      loggedInUser
    );

    // Update memory

    setToken(jwt);

    setUser(
      loggedInUser
    );

  };

  // ===================================================
  // Sign Out
  // ===================================================

  const signOut = async () => {
    console.log("========== SIGN OUT START ==========");
  
    try {
      // Clear storage
      await deleteToken();
      await deleteUser();
  
      console.log("Stored authentication deleted.");
  
    } catch (error) {
      console.log("STORAGE LOGOUT ERROR:", error);
    }
  
    // IMPORTANT:
    // Clear React state regardless of whether storage succeeded.
    setToken(null);
    setUser(null);
  
    console.log("React authentication state cleared.");
    console.log("========== SIGN OUT COMPLETE ==========");
  };

  // ===================================================
  // Provider
  // ===================================================

  return (

    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        signIn,
        signOut,
      }}
    >

      {children}

    </AuthContext.Provider>

  );

}

// =====================================================
// Hook
// =====================================================

export function useAuth() {

  const context =
    useContext(AuthContext);

  if (!context) {

    throw new Error(
      "useAuth must be used inside AuthProvider"
    );

  }

  return context;

}