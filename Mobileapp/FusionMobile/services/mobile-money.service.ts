import api from "./api";

// =====================================================
// Types
// =====================================================

export type MobileMoneyWallet = {
  wallet_id: number;
  phone_number: string;
  provider: string;
  status: string;
  wallet_name?: string | null;
  default: boolean;
  active: boolean;
};

export type LinkWalletData = {
  customer_id: number;
  provider_id: number;
  phone_number: string;
  wallet_name?: string;
  is_default?: boolean;
};

export type UpdateWalletData = {
  wallet_name?: string;
};

// =====================================================
// Get Customer Wallets
// =====================================================

const getCustomerWallets = async (
  customerId: number
) => {

  const response = await api.get(
    `/mpesa/wallets/customer/${customerId}`
  );

  return response.data;
};


// =====================================================
// Get Single Wallet
// =====================================================

const getWallet = async (
  walletId: number
) => {

  const response = await api.get(
    `/mpesa/wallets/${walletId}`
  );

  return response.data;
};


// =====================================================
// Link Wallet
// =====================================================

const linkWallet = async (
  data: LinkWalletData
) => {

  const response = await api.post(
    `/mpesa/wallets`,
    data
  );

  return response.data;
};


// =====================================================
// Update Wallet
// =====================================================

const updateWallet = async (
  walletId: number,
  data: UpdateWalletData
) => {

  const response = await api.patch(
    `/mpesa/wallets/${walletId}`,
    data
  );

  return response.data;
};


// =====================================================
// Set Default Wallet
// =====================================================

const setDefaultWallet = async (
  walletId: number
) => {

  const response = await api.patch(
    `/mpesa/wallets/${walletId}/default`
  );

  return response.data;
};


// =====================================================
// Activate Wallet
// =====================================================

const activateWallet = async (
  walletId: number
) => {

  const response = await api.patch(
    `/mpesa/wallets/${walletId}/activate`
  );

  return response.data;
};


// =====================================================
// Deactivate Wallet
// =====================================================

const deactivateWallet = async (
  walletId: number
) => {

  const response = await api.patch(
    `/mpesa/wallets/${walletId}/deactivate`
  );

  return response.data;
};


// =====================================================
// Delete Wallet
// =====================================================

const deleteWallet = async (
  walletId: number
) => {

  const response = await api.delete(
    `/mpesa/wallets/${walletId}`
  );

  return response.data;
};


// =====================================================
// Export
// =====================================================

const mobileMoneyService = {

  getCustomerWallets,

  getWallet,

  linkWallet,

  updateWallet,

  setDefaultWallet,

  activateWallet,

  deactivateWallet,

  deleteWallet,

};

export default mobileMoneyService;