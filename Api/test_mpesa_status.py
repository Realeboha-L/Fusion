from Api.Middleware.mpesa.mpesa_service import MpesaService


def main():

    result = MpesaService.query_transaction_status(
    query_reference="c1179bedba39419dac6f",
    service_provider_code="000000"
)

    print(result)

    print()
    print("FINAL RESULT:")
    print(result)


if __name__ == "__main__":
    main()