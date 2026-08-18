import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

// =====================================================
// Token
// =====================================================

export const saveToken = async (
  token: string
) => {
  await AsyncStorage.setItem(
    TOKEN_KEY,
    token
  );
};

export const getToken = async () => {
  return await AsyncStorage.getItem(
    TOKEN_KEY
  );
};

export const deleteToken = async () => {
  await AsyncStorage.removeItem(
    TOKEN_KEY
  );
};

// =====================================================
// User
// =====================================================

export const saveUser = async (
  user: any
) => {
  await AsyncStorage.setItem(
    USER_KEY,
    JSON.stringify(user)
  );
};

export const getUser = async () => {

  const value =
    await AsyncStorage.getItem(
      USER_KEY
    );

  if (!value) {
    return null;
  }

  try {

    return JSON.parse(value);

  } catch (error) {

    console.log(
      "GET USER PARSE ERROR:",
      error
    );

    return null;

  }
};

export const deleteUser = async () => {

  await AsyncStorage.removeItem(
    USER_KEY
  );

};

// =====================================================
// Clear everything
// =====================================================

export const clearStorage = async () => {

  await AsyncStorage.multiRemove([
    TOKEN_KEY,
    USER_KEY,
  ]);

};