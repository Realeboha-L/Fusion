import API from "./api";

// =====================================================
// Types
// =====================================================

export type MobileMoneyProvider = {
  provider_id: number;
  provider_name: string;
  provider_code?: string;
  country?: string;
  currency_code?: string;
  api_environment?: string;
  is_active?: boolean;
};

export type Wallet = {
  wallet_id: number;
  customer_id?: number;
  provider_id?: number;

  provider: string;

  phone_number: string;

  wallet_name: string | null;

  status: string;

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

export type MpesaTransactionData = {
  account_id: number;
  wallet_id: number;
  amount: number;
  narration?: string;
};

// =====================================================
// Get Customer Wallets
// =====================================================

const getCustomerWallets = async (
  customerId: number
): Promise<Wallet[]> => {

  console.log(
    "GET CUSTOMER WALLETS:",
    customerId
  );

  const response = await API.get(
    `/mpesa/wallets/customer/${customerId}`
  );

  console.log(
    "WALLETS API RESPONSE:",
    response.data
  );

  // Backend may return:
  //
  // { wallets: [...] }
  //
  // OR:
  //
  // [...]

  if (Array.isArray(response.data)) {
    return response.data;
  }

  if (
    response.data &&
    Array.isArray(response.data.wallets)
  ) {
    return response.data.wallets;
  }

  return [];
};

// =====================================================
// Get Single Wallet
// =====================================================

const getWallet = async (
  walletId: number
): Promise<Wallet> => {

  const response = await API.get(
    `/mpesa/wallets/${walletId}`
  );

  return response.data;
};

// =====================================================
// Get Mobile Money Providers
// =====================================================

const getProviders = async (): Promise<
  MobileMoneyProvider[]
> => {

  console.log(
    "GET MOBILE MONEY PROVIDERS"
  );

  const response = await API.get(
    `/mpesa/providers`
  );

  console.log(
    "PROVIDERS API RESPONSE:",
    response.data
  );

  if (Array.isArray(response.data)) {
    return response.data;
  }

  if (
    response.data &&
    Array.isArray(response.data.providers)
  ) {
    return response.data.providers;
  }

  return [];
};

// =====================================================
// Link Wallet
// =====================================================

const linkWallet = async (
  data: LinkWalletData
) => {

  console.log(
    "LINK WALLET REQUEST:",
    data
  );

  const response = await API.post(
    `/mpesa/wallets`,
    data
  );

  console.log(
    "LINK WALLET RESPONSE:",
    response.data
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

  const response = await API.patch(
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

  const response = await API.patch(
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

  const response = await API.patch(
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

  const response = await API.patch(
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

  const response = await API.delete(
    `/mpesa/wallets/${walletId}`
  );

  return response.data;
};

// =====================================================
// Deposit
// =====================================================

const deposit = async (
  data: MpesaTransactionData
) => {

  console.log(
    "M-PESA DEPOSIT REQUEST:",
    data
  );

  const response = await API.post(
    `/mpesa/deposit`,
    data
  );

  return response.data;
};

// =====================================================
// Withdraw
// =====================================================

const withdraw = async (
  data: MpesaTransactionData
) => {

  console.log(
    "M-PESA WITHDRAW REQUEST:",
    data
  );

  const response = await API.post(
    `/mpesa/withdraw`,
    data
  );

  return response.data;
};

// =====================================================
// Service
// =====================================================

const mpesaService = {

  getCustomerWallets,

  getWallet,

  getProviders,

  linkWallet,

  updateWallet,

  setDefaultWallet,

  activateWallet,

  deactivateWallet,

  deleteWallet,

  deposit,

  withdraw,

};

export default mpesaService;