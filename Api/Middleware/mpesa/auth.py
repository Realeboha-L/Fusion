import requests


from Api.Middleware.mpesa.config import (
    MPESA_API_KEY,
    MPESA_PUBLIC_KEY,
    MPESA_SESSION_ENDPOINT
)


from Api.Middleware.mpesa.encryption import (
    EncryptedVariables
)



def generate_session():



    if not MPESA_API_KEY:

        raise Exception(
            "M-Pesa API key missing"
        )



    if not MPESA_PUBLIC_KEY:

        raise Exception(
            "M-Pesa public key missing"
        )



    try:


        # ---------------------------------
        # Encrypt API Key
        # ---------------------------------

        encrypted_api_key = (
            EncryptedVariables.encrypt_api_key(
                MPESA_API_KEY,
                MPESA_PUBLIC_KEY
            )
        )
        
        print("API KEY LENGTH:")
        print(len(MPESA_API_KEY))

        print("PUBLIC KEY LENGTH:")
        print(len(MPESA_PUBLIC_KEY))

        print("ENCRYPTED KEY LENGTH:")
        print(len(encrypted_api_key))
        print("RAW API KEY:")
        print(repr(MPESA_API_KEY))



        headers = {

            "Authorization":
                f"Bearer {encrypted_api_key}",

            "Content-Type":
                "application/json",

            "Origin":
                "developer.vodacom.com"

        }



        print(
            "M-Pesa Session URL:"
        )

        print(
            MPESA_SESSION_ENDPOINT
        )



        response = requests.get(

            MPESA_SESSION_ENDPOINT,

            headers=headers,

            timeout=30

        )



        print(
            "STATUS CODE:"
        )

        print(
            response.status_code
        )


        print(
            "RESPONSE:"
        )

        print(
            response.text
        )



        if response.status_code != 200:

            raise Exception(
                "Session generation failed"
            )



        data = response.json()



        session_id = data.get(
            "output_SessionID"
        )



        if not session_id:

            raise Exception(
                f"No session returned: {data}"
            )



        # ---------------------------------
        # Encrypt Session
        # ---------------------------------

        encrypted_session = (
            EncryptedVariables.encrypt_session_key(
                session_id,
                MPESA_PUBLIC_KEY
            )
        )



        return {

            "session_id": session_id,

            "encrypted_session":
                encrypted_session

        }



    except Exception as e:


        raise Exception(

            f"M-Pesa authentication failed: {str(e)}"

        )