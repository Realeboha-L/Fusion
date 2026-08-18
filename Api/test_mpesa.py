from Api.Middleware.mpesa.mpesa_service import (
    MpesaService
)


def main():

    print()
    print("================================")
    print("TESTING M-PESA C2B")
    print("================================")

    result = MpesaService.c2b_payment(

        amount=10,

        phone_number="26650000000",

        reference="FUSIONTEST001",

        description="Fusion Bank Test Deposit"

    )

    print()
    print("FINAL RESULT:")
    print(result)


if __name__ == "__main__":
    main()