# =====================================================
# Link Mobile Money Wallet
# =====================================================

def validate_link_wallet(data):

    required_fields = [

        "customer_id",

        "provider_id",

        "phone_number"

    ]


    for field in required_fields:

        if field not in data:

            return False, f"{field} is required"


        if data[field] == "" or data[field] is None:

            return False, f"{field} cannot be empty"


    phone = str(data["phone_number"])


    if len(phone) < 8:

        return False, "Invalid phone number"


    return True, None



# =====================================================
# Update Wallet
# =====================================================

def validate_update_wallet(data):

    if "wallet_name" in data:

        if len(data["wallet_name"]) > 150:

            return False, "Wallet name is too long"


    return True, None



# =====================================================
# Set Default Wallet
# =====================================================

def validate_set_default(data):

    if "wallet_id" not in data:

        return False, "wallet_id is required"


    return True, None



# =====================================================
# Bank → Wallet Transfer
# =====================================================

def validate_bank_to_wallet_transfer(data):

    required_fields = [

        "account_id",

        "wallet_id",

        "amount"

    ]


    for field in required_fields:

        if field not in data:

            return False, f"{field} is required"


    try:

        amount = float(data["amount"])

    except:

        return False, "Invalid amount"


    if amount <= 0:

        return False, "Amount must be greater than zero"


    return True, None



# =====================================================
# Wallet → Bank Transfer
# =====================================================

def validate_wallet_to_bank_transfer(data):

    required_fields = [

        "wallet_id",

        "account_id",

        "amount"

    ]


    for field in required_fields:

        if field not in data:

            return False, f"{field} is required"


    try:

        amount = float(data["amount"])

    except:

        return False, "Invalid amount"


    if amount <= 0:

        return False, "Amount must be greater than zero"


    return True, None