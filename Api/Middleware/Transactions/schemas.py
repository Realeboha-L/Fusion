from decimal import Decimal


def validate_transfer(data):

    required = [
        "source_account_id",
        "destination_account_id",
        "amount"
    ]


    for field in required:

        if field not in data:

            return False, f"{field} is required"



    try:

        amount = Decimal(
            str(data["amount"])
        )


        if amount <= 0:

            return False, "Amount must be greater than zero"


    except:

        return False, "Invalid amount"



    if (
        data["source_account_id"]
        ==
        data["destination_account_id"]
    ):

        return False, "Cannot transfer to the same account"



    return True, None