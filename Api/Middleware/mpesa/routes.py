from flask import Blueprint, request, jsonify

from flask_jwt_extended import jwt_required

from Api.Middleware.mpesa.services import (

    link_wallet,

    get_customer_wallets,

    get_wallet,

    update_wallet,

    set_default_wallet,

    activate_wallet,

    deactivate_wallet,

    delete_wallet,
    mpesa_deposit,
    mpesa_withdrawal,
    get_active_providers

)



mpesa_bp = Blueprint(
    "mpesa_bp",
    __name__
)



# =====================================================
# Link Wallet
# =====================================================

@mpesa_bp.route(
    "/wallets",
    methods=["POST"]
)
@jwt_required()
def create_wallet():

    try:

        data = request.get_json()


        wallet, error = link_wallet(data)


        if error:

            return jsonify({

                "error": error

            }),400



        return jsonify({

            "message":
                "Wallet linked successfully",

            "wallet": {

                "wallet_id":
                    wallet.wallet_id,

                "phone_number":
                    wallet.phone_number,

                "status":
                    wallet.wallet_status.status_name

            }

        }),201



    except Exception as e:


        return jsonify({

            "error": str(e)

        }),400





# =====================================================
# Get Customer Wallets
# =====================================================

@mpesa_bp.route(
    "/wallets/customer/<int:customer_id>",
    methods=["GET"]
)
@jwt_required()
def customer_wallets(customer_id):

    try:


        wallets = get_customer_wallets(
            customer_id
        )


        result = []


        for wallet in wallets:


            result.append({

                "wallet_id":
                    wallet.wallet_id,

                "phone_number":
                    wallet.phone_number,

                "provider":
                    wallet.provider.provider_name,

                "status":
                    wallet.wallet_status.status_name,

                "default":
                    wallet.is_default,

                "active":
                    wallet.is_active

            })



        return jsonify({

            "wallets": result

        }),200



    except Exception as e:


        return jsonify({

            "error": str(e)

        }),400





# =====================================================
# Get Single Wallet
# =====================================================

@mpesa_bp.route(
    "/wallets/<int:wallet_id>",
    methods=["GET"]
)
@jwt_required()
def wallet_details(wallet_id):


    wallet = get_wallet(
        wallet_id
    )


    if not wallet:

        return jsonify({

            "message":
                "Wallet not found"

        }),404



    return jsonify({

        "wallet_id":
            wallet.wallet_id,

        "phone_number":
            wallet.phone_number,

        "provider":
            wallet.provider.provider_name,

        "status":
            wallet.wallet_status.status_name,

        "wallet_name":
            wallet.wallet_name,

        "default":
            wallet.is_default,

        "active":
            wallet.is_active

    }),200





# =====================================================
# Update Wallet
# =====================================================

@mpesa_bp.route(
    "/wallets/<int:wallet_id>",
    methods=["PATCH"]
)
@jwt_required()
def update_wallet_route(wallet_id):


    try:


        data = request.get_json()


        wallet, error = update_wallet(
            wallet_id,
            data
        )


        if error:

            return jsonify({

                "error": error

            }),400



        return jsonify({

            "message":
                "Wallet updated successfully"

        }),200



    except Exception as e:


        return jsonify({

            "error":str(e)

        }),400





# =====================================================
# Set Default Wallet
# =====================================================

@mpesa_bp.route(
    "/wallets/<int:wallet_id>/default",
    methods=["PATCH"]
)
@jwt_required()
def default_wallet(wallet_id):


    wallet, error = set_default_wallet(
        wallet_id
    )


    if error:

        return jsonify({

            "error": error

        }),400



    return jsonify({

        "message":
            "Default wallet updated"

    }),200





# =====================================================
# Activate Wallet
# =====================================================

@mpesa_bp.route(
    "/wallets/<int:wallet_id>/activate",
    methods=["PATCH"]
)
@jwt_required()
def activate(wallet_id):


    wallet, error = activate_wallet(
        wallet_id
    )


    if error:

        return jsonify({

            "error":error

        }),400



    return jsonify({

        "message":
            "Wallet activated"

    }),200





# =====================================================
# Deactivate Wallet
# =====================================================

@mpesa_bp.route(
    "/wallets/<int:wallet_id>/deactivate",
    methods=["PATCH"]
)
@jwt_required()
def deactivate(wallet_id):


    wallet, error = deactivate_wallet(
        wallet_id
    )


    if error:

        return jsonify({

            "error":error

        }),400



    return jsonify({

        "message":
            "Wallet deactivated"

    }),200





# =====================================================
# Delete Wallet
# =====================================================

@mpesa_bp.route(
    "/wallets/<int:wallet_id>",
    methods=["DELETE"]
)
@jwt_required()
def remove_wallet(wallet_id):


    result = delete_wallet(
        wallet_id
    )


    if result != "Wallet deleted successfully":

        return jsonify({

            "error": result

        }),400



    return jsonify({

        "message":result

    }),200
    
    
# =====================================================
# M-Pesa Deposit
# =====================================================

@mpesa_bp.route(
    "/deposit",
    methods=["POST"]
)
@jwt_required()
def mpesa_deposit_route():

    try:

        data = request.get_json()


        transaction, error = mpesa_deposit(
            data
        )


        if error:

            return jsonify({

                "error": error

            }), 400


        return jsonify({

            "message":
                "M-Pesa deposit successful",

            "transaction": {

                "transaction_id":
                    transaction.transaction_id,

                "transaction_reference":
                    transaction.transaction_reference,

                "amount":
                    str(transaction.amount),

                "status":
                    "SUCCESS",

                "account_id":
                    transaction.destination_account_id,

                "transaction_date":
                    transaction.transaction_date.isoformat()

            }

        }), 201


    except Exception as e:

        return jsonify({

            "error": str(e)

        }), 500
        
# =====================================================
# M-Pesa Withdrawal
# =====================================================

@mpesa_bp.route(
    "/withdraw",
    methods=["POST"]
)
@jwt_required()
def withdraw():

    try:

        data = request.get_json()

        transaction, error = mpesa_withdrawal(
            data
        )

        if error:

            return jsonify({
                "error": error
            }), 400

        return jsonify({

            "message":
                "M-Pesa withdrawal successful",

            "transaction": {

                "transaction_id":
                    transaction.transaction_id,

                "transaction_reference":
                    transaction.transaction_reference,

                "account_id":
                    transaction.source_account_id,

                "amount":
                    str(transaction.amount),

                "status":
                    "SUCCESS",

                "transaction_date":
                    transaction.transaction_date.isoformat()
            }

        }), 201

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 400
        
        
# =====================================================
# Get Active Mobile Money Providers
# =====================================================

@mpesa_bp.route(
    "/providers",
    methods=["GET"]
)
@jwt_required()
def active_providers():

    try:

        providers = get_active_providers()

        result = []

        for provider in providers:

            result.append({

                "provider_id":
                    provider.provider_id,

                "provider_code":
                    provider.provider_code,

                "provider_name":
                    provider.provider_name,

                "country":
                    provider.country,

                "currency_code":
                    provider.currency_code,

                "api_environment":
                    provider.api_environment,

                "is_active":
                    provider.is_active,

            })

        return jsonify({

            "providers": result

        }), 200

    except Exception as e:

        return jsonify({

            "error": str(e)

        }), 500