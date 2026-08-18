
import base64

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import padding


class EncryptedVariables:

    # =====================================================
    # Encrypt M-Pesa API Key
    # =====================================================

    @staticmethod
    def encrypt_api_key(
        api_key,
        public_key_base64
    ):

        if not api_key:
            raise ValueError(
                "M-Pesa API key is empty"
            )

        if not public_key_base64:
            raise ValueError(
                "M-Pesa public key is empty"
            )

        # -------------------------------------------------
        # Decode the Base64 public key
        # -------------------------------------------------

        try:

            public_key_bytes = base64.b64decode(
                public_key_base64,
                validate=True
            )

        except Exception as e:

            raise ValueError(
                f"Invalid Base64 public key: {e}"
            )

        # -------------------------------------------------
        # Load the RSA public key
        # -------------------------------------------------

        try:

            public_key = serialization.load_der_public_key(
                public_key_bytes
            )

        except Exception as e:

            raise ValueError(
                f"Unable to load RSA public key: {e}"
            )

        # -------------------------------------------------
        # Diagnostic information
        # DO NOT print the actual API key
        # -------------------------------------------------

        print()
        print("=== M-PESA ENCRYPTION CHECK ===")

        print(
            "API KEY LENGTH:",
            len(api_key)
        )

        print(
            "API KEY BYTES LENGTH:",
            len(
                api_key.encode("utf-8")
            )
        )

        print(
            "PUBLIC KEY STRING LENGTH:",
            len(public_key_base64)
        )

        print(
            "PUBLIC KEY FIRST 20:"
        )

        print(
            public_key_base64[:20]
        )

        print(
            "PUBLIC KEY LAST 20:"
        )

        print(
            public_key_base64[-20:]
        )

        print(
            "DECODED PUBLIC KEY LENGTH:",
            len(public_key_bytes)
        )

        print(
            "PUBLIC KEY TYPE:",
            type(public_key).__name__
        )

        print(
            "================================"
        )

        # -------------------------------------------------
        # RSA encrypt API key
        # -------------------------------------------------

        try:

            encrypted_bytes = public_key.encrypt(

                api_key.encode("utf-8"),

                padding.PKCS1v15()

            )

        except Exception as e:

            raise ValueError(
                f"RSA API key encryption failed: {e}"
            )

        # -------------------------------------------------
        # Encode encrypted API key as Base64
        # -------------------------------------------------

        encrypted_api_key = base64.b64encode(
            encrypted_bytes
        ).decode("utf-8")

        print(
            "ENCRYPTED KEY LENGTH:",
            len(encrypted_api_key)
        )

        print(
            "================================"
        )
        print()

        return encrypted_api_key


    # =====================================================
    # Encrypt M-Pesa Session ID
    # =====================================================

    @staticmethod
    def encrypt_session_key(
        session_key,
        public_key_base64
    ):

        if not session_key:
            raise ValueError(
                "M-Pesa session key is empty"
            )

        if not public_key_base64:
            raise ValueError(
                "M-Pesa public key is empty"
            )

        # -------------------------------------------------
        # Decode Base64 public key
        # -------------------------------------------------

        try:

            public_key_bytes = base64.b64decode(
                public_key_base64,
                validate=True
            )

        except Exception as e:

            raise ValueError(
                f"Invalid Base64 public key: {e}"
            )

        # -------------------------------------------------
        # Load RSA public key
        # -------------------------------------------------

        try:

            public_key = serialization.load_der_public_key(
                public_key_bytes
            )

        except Exception as e:

            raise ValueError(
                f"Unable to load RSA public key: {e}"
            )

        # -------------------------------------------------
        # Encrypt session ID
        # -------------------------------------------------

        try:

            encrypted_bytes = public_key.encrypt(

                str(session_key).encode("utf-8"),

                padding.PKCS1v15()

            )

        except Exception as e:

            raise ValueError(
                f"RSA session encryption failed: {e}"
            )

        # -------------------------------------------------
        # Base64 encode encrypted session
        # -------------------------------------------------

        encrypted_session = base64.b64encode(
            encrypted_bytes
        ).decode("utf-8")

        return encrypted_session

