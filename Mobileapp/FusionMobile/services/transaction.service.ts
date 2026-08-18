import api from "./api";

export interface TransferRequest {
  source_account_id: number;
  destination_account_id: number;
  amount: number;
  narration?: string;
}

const transactionService = {
  async transfer(data: TransferRequest) {
    console.log("========== TRANSFER REQUEST ==========");
    console.log("Sending:", data);

    const response = await api.post(
      "/transactions/transfer",
      data
    );

    console.log("========== TRANSFER RESPONSE ==========");
    console.log("Status:", response.status);
    console.log("Data:", response.data);

    return response.data;
  },

  async getTransactions(accountId: number) {
    const response = await api.get(
      `/api/accounts/${accountId}/transactions`
    );

    return response.data;
  },

  async getStatement(accountId: number) {
    const response = await api.get(
      `/api/accounts/${accountId}/statement`
    );

    return response.data;
  },

  async getFilteredStatement(
    accountId: number,
    params?: {
      start_date?: string;
      end_date?: string;
      transaction_type?: string;
    }
  ) {
    const response = await api.get(
      `/api/accounts/${accountId}/statement/filter`,
      {
        params,
      }
    );

    return response.data;
  },
};

export default transactionService;