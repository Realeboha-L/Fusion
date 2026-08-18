
import uuid
import requests

from Api.Middleware.mpesa.config import (
    MPESA_BASE_URL,
    MPESA_COUNTRY_CONTEXT
)

from Api.Middleware.mpesa.auth import (
    generate_session
)


# =====================================================
# M-Pesa Service
# =====================================================

class MpesaService:

    # =================================================
    # C2B PAYMENT - DEPOSIT
    # =================================================

    @staticmethod
    def c2b_payment(
        amount,
        phone_number,
        reference,
        description="Fusion Bank Deposit"
    ):
        description = "FusionBankDeposit"

        print("PURCHASED ITEMS DESCRIPTION:", repr(description))
        print("DESCRIPTION TYPE:", type(description))
        print("DESCRIPTION LENGTH:", len(description))
        

        # -------------------------------------------------
        # Validate amount
        # -------------------------------------------------

        if amount is None:
            raise ValueError(
                "Amount is required"
            )

        try:
            amount_value = float(amount)

        except (TypeError, ValueError):
            raise ValueError(
                "Amount must be numeric"
            )

        if amount_value <= 0:
            raise ValueError(
                "Amount must be greater than zero"
            )

        # -------------------------------------------------
        # Validate phone number
        # -------------------------------------------------

        if not phone_number:
            raise ValueError(
                "Phone number is required"
            )

        # -------------------------------------------------
        # Validate reference
        # -------------------------------------------------

        if not reference:
            raise ValueError(
                "Transaction reference is required"
            )

        # -------------------------------------------------
        # Generate M-Pesa session
        # -------------------------------------------------

        session_data = generate_session()

        if not session_data:
            raise Exception(
                "Unable to generate M-Pesa session"
            )

        session_id = session_data["session_id"]

        encrypted_session = (
            session_data["encrypted_session"]
        )

        # -------------------------------------------------
        # Clean phone
        # -------------------------------------------------

        clean_phone = (
            str(phone_number)
            .strip()
            .replace("+", "")
        )

        # -------------------------------------------------
        # Clean reference
        # -------------------------------------------------

        clean_reference = (
            str(reference)
            .strip()
            .replace("-", "")
            [:20]
        )

        # -------------------------------------------------
        # Generate conversation ID
        # -------------------------------------------------

        conversation_id = (
            uuid.uuid4().hex[:20]
        )

        # -------------------------------------------------
        # C2B endpoint
        # -------------------------------------------------

        url = (
            f"{MPESA_BASE_URL}/"
            f"sandbox/ipg/v2/"
            f"{MPESA_COUNTRY_CONTEXT}/"
            f"c2bPayment/singleStage/"
        )
        
        print("PURCHASED ITEMS DESCRIPTION:", repr(description))
        print("DESCRIPTION TYPE:", type(description))
        print("DESCRIPTION LENGTH:", len(str(description)))

        # -------------------------------------------------
        # C2B payload
        # -------------------------------------------------

        payload = {

            "input_Amount":
                str(int(amount_value)),

            "input_Country":
                "LES",

            "input_Currency":
                "LSL",

            "input_CustomerMSISDN":
                clean_phone,

            "input_ServiceProviderCode":
                "000000",

            "input_TransactionReference":
                clean_reference,

            "input_ThirdPartyConversationID":
                conversation_id,

            "input_PurchasedItemsDesc":
                description,

            "input_SessionID":
                session_id
        }

        # -------------------------------------------------
        # Headers
        # -------------------------------------------------

        headers = {

            "Authorization":
                f"Bearer {encrypted_session}",

            "Content-Type":
                "application/json",

            "Origin":
                "developer.vodacom.com"
        }

        # -------------------------------------------------
        # Debug
        # -------------------------------------------------

        print()
        print("======================================")
        print("M-PESA C2B PAYMENT")
        print("======================================")

        print(
            "URL:",
            url
        )

        print(
            "AMOUNT:",
            amount_value
        )

        print(
            "PHONE:",
            clean_phone
        )

        print(
            "REFERENCE:",
            clean_reference
        )

        print(
            "CONVERSATION ID:",
            conversation_id
        )

        print(
            "SESSION GENERATED: YES"
        )

        print(
            "SESSION ENCRYPTED: YES"
        )

        print("======================================")

        # -------------------------------------------------
        # Send request
        # -------------------------------------------------

        try:

            response = requests.post(
                url,
                json=payload,
                headers=headers,
                timeout=30
            )

        except requests.RequestException as e:

            print(
                "M-Pesa request error:",
                str(e)
            )

            raise Exception(
                f"M-Pesa request failed: {str(e)}"
            )

        # -------------------------------------------------
        # Parse response
        # -------------------------------------------------

        try:

            response_data = response.json()

        except ValueError:

            response_data = {
                "raw_response":
                    response.text
            }

        # -------------------------------------------------
        # Print response
        # -------------------------------------------------

        print()
        print("M-PESA STATUS CODE:")

        print(
            response.status_code
        )

        print("M-PESA RESPONSE:")

        print(
            response_data
        )

        print("======================================")

        # -------------------------------------------------
        # Return result
        # -------------------------------------------------

        return {

            "http_status":
                response.status_code,

            "success":
                response.status_code in (
                    200,
                    201
                ),

            "data":
                response_data,

            "reference":
                clean_reference,

            "conversation_id":
                conversation_id
        }


    # =====================================================
    # B2C PAYMENT - WITHDRAWAL
    # =====================================================

    @staticmethod
    def b2c_payment(
        amount,
        phone_number,
        reference,
        description="Fusion Bank Withdrawal"
    ):

        # -------------------------------------------------
        # Validate amount
        # -------------------------------------------------

        if amount is None:
            raise ValueError(
                "Amount is required"
            )

        try:

            amount_value = float(amount)

        except (TypeError, ValueError):

            raise ValueError(
                "Amount must be numeric"
            )

        if amount_value <= 0:

            raise ValueError(
                "Amount must be greater than zero"
            )

        # -------------------------------------------------
        # Validate phone
        # -------------------------------------------------

        if not phone_number:

            raise ValueError(
                "Phone number is required"
            )

        # -------------------------------------------------
        # Validate reference
        # -------------------------------------------------

        if not reference:

            raise ValueError(
                "Transaction reference is required"
            )

        # -------------------------------------------------
        # Generate session
        # -------------------------------------------------

        session_data = generate_session()

        if not session_data:

            raise Exception(
                "Unable to generate M-Pesa session"
            )

        session_id = (
            session_data["session_id"]
        )

        encrypted_session = (
            session_data["encrypted_session"]
        )

        # -------------------------------------------------
        # Clean phone number
        # -------------------------------------------------

        clean_phone = (
            str(phone_number)
            .strip()
            .replace("+", "")
        )

        # -------------------------------------------------
        # Clean transaction reference
        #
        # M-Pesa allows 1-20 characters
        # -------------------------------------------------

        clean_reference = (
            str(reference)
            .strip()
            .replace("-", "")
            .replace("_", "")
            [:20]
        )

        # -------------------------------------------------
        # Clean payment description
        #
        # M-Pesa B2C requires:
        #
        # ^[0-9a-zA-Z \w+]{1,256}$
        #
        # Therefore we remove unsupported characters.
        # -------------------------------------------------

        clean_description = (
            str(description)
            .strip()
        )

       # -------------------------------------------------
# M-Pesa payment description
# -------------------------------------------------

        clean_description = "FusionBankWithdrawal"

        print(
        "PAYMENT ITEMS DESCRIPTION:",
         repr(clean_description)
       )

        print(
         "DESCRIPTION TYPE:",
         type(clean_description)
        )

        print(
         "DESCRIPTION LENGTH:",
         len(clean_description)
        )  

        # -------------------------------------------------
        # Generate conversation ID
        # -------------------------------------------------

        conversation_id = (
            uuid.uuid4().hex[:20]
        )

        # -------------------------------------------------
        # B2C endpoint
        # -------------------------------------------------

        url = (
            f"{MPESA_BASE_URL}/"
            f"sandbox/ipg/v2/"
            f"{MPESA_COUNTRY_CONTEXT}/"
            f"b2cPayment/"
        )

        # -------------------------------------------------
        # B2C payload
        # -------------------------------------------------

        payload = {

            "input_Amount":
                str(amount_value),

            "input_CustomerMSISDN":
                clean_phone,

            "input_Country":
                "LES",

            "input_Currency":
                "LSL",

            "input_ServiceProviderCode":
                "000000",

            "input_TransactionReference":
                clean_reference,

            "input_ThirdPartyConversationID":
                conversation_id,

            "input_PurchasedItemsDesc":
                clean_description,

            "input_SessionID":
                session_id
        }

        # -------------------------------------------------
        # Headers
        # -------------------------------------------------

        headers = {

            "Authorization":
                f"Bearer {encrypted_session}",

            "Content-Type":
                "application/json",

            "Origin":
                "developer.vodacom.com"
        }

        # -------------------------------------------------
        # Debug
        # -------------------------------------------------

        print()
        print("======================================")
        print("M-PESA B2C PAYMENT - WITHDRAWAL")
        print("======================================")

        print(
            "URL:",
            url
        )

        print(
            "AMOUNT:",
            amount_value
        )

        print(
            "PHONE:",
            clean_phone
        )

        print(
            "REFERENCE:",
            clean_reference
        )

        print(
            "DESCRIPTION:",
            clean_description
        )

        print(
            "CONVERSATION ID:",
            conversation_id
        )

        print(
            "SESSION GENERATED: YES"
        )

        print(
            "SESSION ENCRYPTED: YES"
        )

        print("======================================")

        # -------------------------------------------------
        # Send request
        # -------------------------------------------------

        try:

            response = requests.post(
                url,
                json=payload,
                headers=headers,
                timeout=30
            )

        except requests.RequestException as e:

            print(
                "M-Pesa withdrawal request error:",
                str(e)
            )

            raise Exception(
                f"M-Pesa withdrawal request failed: {str(e)}"
            )

        # -------------------------------------------------
        # Parse response
        # -------------------------------------------------

        try:

            response_data = response.json()

        except ValueError:

            response_data = {

                "raw_response":
                    response.text

            }

        # -------------------------------------------------
        # Print response
        # -------------------------------------------------

        print()
        print("M-PESA STATUS CODE:")

        print(
            response.status_code
        )

        print()

        print("M-PESA RESPONSE:")

        print(
            response_data
        )

        print("======================================")

        # -------------------------------------------------
        # Determine success
        # -------------------------------------------------

        success = (

            response.status_code in (
                200,
                201
            )

            and

            response_data.get(
                "output_ResponseCode"
            ) == "INS-0"

        )

        # -------------------------------------------------
        # Return result
        # -------------------------------------------------

        return {

            "http_status":
                response.status_code,

            "success":
                success,

            "data":
                response_data,

            "reference":
                clean_reference,

            "conversation_id":
                conversation_id

        }


    # =====================================================
    # QUERY TRANSACTION STATUS
    # =====================================================

    @staticmethod
    def query_transaction_status(
        query_reference,
        service_provider_code="000000"
    ):

        # -------------------------------------------------
        # Validate query reference
        # -------------------------------------------------

        if not query_reference:

            raise ValueError(
                "Query reference is required"
            )

        query_reference = str(
            query_reference
        ).strip()

        # -------------------------------------------------
        # Generate M-Pesa session
        # -------------------------------------------------

        session = generate_session()

        if not isinstance(
            session,
            dict
        ):

            raise Exception(
                "Invalid M-Pesa session response"
            )

        session_id = session.get(
            "session_id"
        )

        encrypted_session = session.get(
            "encrypted_session"
        )

        if not session_id:

            raise Exception(
                "M-Pesa session ID missing"
            )

        if not encrypted_session:

            raise Exception(
                "Encrypted M-Pesa session missing"
            )

        # -------------------------------------------------
        # Generate third-party conversation ID
        # -------------------------------------------------

        third_party_conversation_id = (
            uuid.uuid4().hex[:20]
        )

        # -------------------------------------------------
        # Query URL
        # -------------------------------------------------

        url = (
            f"{MPESA_BASE_URL}/"
            f"sandbox/ipg/v2/"
            f"{MPESA_COUNTRY_CONTEXT}/"
            f"queryTransactionStatus/"
        )

        # -------------------------------------------------
        # Query parameters
        # -------------------------------------------------

        params = {

            "input_QueryReference":
                query_reference,

            "input_Country":
                "LES",

            "input_ServiceProviderCode":
                str(
                    service_provider_code
                ).strip(),

            "input_ThirdPartyConversationID":
                third_party_conversation_id

        }

        # -------------------------------------------------
        # Headers
        # -------------------------------------------------

        headers = {

            "Authorization":
                f"Bearer {encrypted_session}",

            "Content-Type":
                "application/json",

            "Origin":
                "developer.vodacom.com"

        }

        # -------------------------------------------------
        # Debug
        # -------------------------------------------------

        print()
        print("======================================")
        print("M-PESA TRANSACTION STATUS QUERY")
        print("======================================")

        print(
            "URL:",
            url
        )

        print(
            "QUERY REFERENCE:",
            query_reference
        )

        print(
            "QUERY REFERENCE LENGTH:",
            len(query_reference)
        )

        print(
            "SERVICE PROVIDER CODE:",
            service_provider_code
        )

        print(
            "COUNTRY:",
            "LES"
        )

        print(
            "CONVERSATION ID:",
            third_party_conversation_id
        )

        print(
            "SESSION GENERATED:",
            "YES"
        )

        print(
            "SESSION ENCRYPTED:",
            "YES"
        )

        print("======================================")
        print()

        # -------------------------------------------------
        # Send request
        # -------------------------------------------------

        try:

            response = requests.get(

                url,

                params=params,

                headers=headers,

                timeout=30

            )

        except requests.RequestException as e:

            raise Exception(
                f"M-Pesa status request failed: {str(e)}"
            )

        # -------------------------------------------------
        # Parse response
        # -------------------------------------------------

        try:

            response_data = response.json()

        except ValueError:

            response_data = {

                "raw_response":
                    response.text

            }

        # -------------------------------------------------
        # Print response
        # -------------------------------------------------

        print(
            "M-PESA STATUS CODE:"
        )

        print(
            response.status_code
        )

        print()

        print(
            "M-PESA RESPONSE:"
        )

        print(
            response_data
        )

        print(
            "======================================"
        )

        # -------------------------------------------------
        # Determine success
        # -------------------------------------------------

        success = (

            response.status_code == 200

            and

            response_data.get(
                "output_ResponseCode"
            ) == "INS-0"

        )

        # -------------------------------------------------
        # Return result
        # -------------------------------------------------

        return {

            "http_status":
                response.status_code,

            "success":
                success,

            "data":
                response_data,

            "query_reference":
                query_reference,

            "conversation_id":
                third_party_conversation_id

        }

