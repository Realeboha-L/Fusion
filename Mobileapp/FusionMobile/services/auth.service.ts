import API from "./api";

export async function login(
  email: string,
  password: string
) {
  console.log("");
  console.log("================================");
  console.log("LOGIN REQUEST STARTED");
  console.log("================================");

  console.log(
    "BASE URL:",
    API.defaults.baseURL
  );

  console.log(
    "EMAIL:",
    email
  );

  try {

    const response = await API.post(
      "api/auth/login",
      {
        email: email.trim(),
        password: password,
      }
    );

    console.log("");
    console.log("================================");
    console.log("LOGIN API RESPONSE");
    console.log("================================");

    console.log(
      "STATUS:",
      response.status
    );

    console.log(
      "DATA:",
      JSON.stringify(
        response.data,
        null,
        2
      )
    );

    console.log("================================");
    console.log("");

    return response.data;

  } catch (error: any) {

    console.log("");
    console.log("================================");
    console.log("LOGIN API ERROR");
    console.log("================================");

    console.log(
      "STATUS:",
      error?.response?.status
    );

    console.log(
      "DATA:",
      error?.response?.data
    );

    console.log(
      "MESSAGE:",
      error?.message
    );

    console.log(
      "URL:",
      error?.config?.url
    );

    console.log(
      "BASE URL:",
      error?.config?.baseURL
    );

    console.log("================================");
    console.log("");

    throw error;
  }
}