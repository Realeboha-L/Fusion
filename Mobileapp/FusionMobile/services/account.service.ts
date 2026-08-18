import API from "./api";

/**
 * Get a single account
 *
 * Backend endpoint:
 * GET /api/accounts/<account_id>
 */
export async function getAccount(
  accountId: number,
  token: string
) {
  const response = await API.get(
    `api/accounts/${accountId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}