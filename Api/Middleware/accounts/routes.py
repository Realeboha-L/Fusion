from flask import Blueprint, request, jsonify

from flask_jwt_extended import (
    jwt_required,
    get_jwt_identity
)

from Api.Middleware.accounts.services import (
    open_account,
    get_customer_accounts,
    get_account,
    freeze_account,
    close_account,
    get_account_summary,
    get_transaction_history,
    get_recent_transactions,
    get_account_statement
)

from Api.Middleware.auth.models import Customer

from Api.Middleware.accounts.models import Account


account_routes = Blueprint(
    "account_routes",
    __name__
)


# =====================================================
# Open Account
# =====================================================

@account_routes.route(
    "/open",
    methods=["POST"]
)
@jwt_required()
def create_account():

    try:

        data = request.get_json()

        account = open_account(

            customer_id=data["customer_id"],

            account_type_id=data["account_type_id"],

            currency_id=data["currency_id"],

            branch_id=data.get("branch_id"),

            account_name=data.get("account_name")

        )

        return jsonify({

            "message":
            "Account opened successfully",

            "account": {

                "account_id":
                account.account_id,

                "account_number":
                account.account_number,

                "customer_id":
                account.customer_id,

                "status":
                account.status.status_name

            }

        }), 201

    except Exception as e:

        return jsonify({

            "error": str(e)

        }), 400


# =====================================================
# GET MY ACCOUNT
# =====================================================
#
# This endpoint uses the JWT to identify the
# currently logged-in user.
#
# Mobile app calls:
#
# GET /api/accounts/me
#
# No account_id is required.
#
# =====================================================

@account_routes.route(
    "/me",
    methods=["GET"]
)
@jwt_required()
def my_account():

    try:

        # ---------------------------------------------
        # Get user_id from JWT
        # ---------------------------------------------

        user_id = int(
            get_jwt_identity()
        )


        # ---------------------------------------------
        # Find customer belonging to user
        # ---------------------------------------------

        customer = Customer.query.filter_by(
            user_id=user_id
        ).first()


        if not customer:

            return jsonify({

                "message":
                "Customer profile not found"

            }), 404


        # ---------------------------------------------
        # Find customer's account
        # ---------------------------------------------

        account = Account.query.filter_by(

            customer_id=
            customer.customer_id

        ).first()


        if not account:

            return jsonify({

                "message":
                "No account found for this customer"

            }), 404


        # ---------------------------------------------
        # Account balance
        # ---------------------------------------------

        ledger_balance = 0.00

        available_balance = 0.00


        if account.balance:

            ledger_balance = float(
                account.balance.ledger_balance
            )

            available_balance = float(
                account.balance.available_balance
            )


        # ---------------------------------------------
        # Return account information
        # ---------------------------------------------

        return jsonify({

            "account": {

                "account_id":
                account.account_id,

                "account_number":
                account.account_number,

                "account_name":
                account.account_name,

                "customer_id":
                account.customer_id,

                "account_type":
                account.account_type.type_name,

                "status":
                account.status.status_name,

                "opening_date":
                str(account.opening_date)
                if account.opening_date
                else None,

                "balance": {

                    "ledger":
                    ledger_balance,

                    "available":
                    available_balance

                }

            }

        }), 200


    except Exception as e:

        return jsonify({

            "error":
            str(e)

        }), 400


# =====================================================
# Get Customer Accounts
# =====================================================

@account_routes.route(
    "/customer/<int:customer_id>",
    methods=["GET"]
)
@jwt_required()
def customer_accounts(customer_id):

    try:

        accounts = get_customer_accounts(
            customer_id
        )

        results = []


        for account in accounts:

            results.append({

                "account_id":
                account.account_id,

                "account_number":
                account.account_number,

                "account_name":
                account.account_name,

                "account_type":
                account.account_type.type_name,

                "status":
                account.status.status_name,

                "balance": {

                    "ledger":
                    float(
                        account.balance.ledger_balance
                    ),

                    "available":
                    float(
                        account.balance.available_balance
                    )

                }

            })


        return jsonify({

            "accounts":
            results

        }), 200


    except Exception as e:

        return jsonify({

            "error":
            str(e)

        }), 400


# =====================================================
# Get Single Account
# =====================================================

@account_routes.route(
    "/<int:account_id>",
    methods=["GET"]
)
@jwt_required()
def account_details(account_id):

    account = get_account(
        account_id
    )


    if not account:

        return jsonify({

            "message":
            "Account not found"

        }), 404


    return jsonify({

        "account_id":
        account.account_id,

        "account_number":
        account.account_number,

        "account_name":
        account.account_name,

        "customer_id":
        account.customer_id,

        "account_type":
        account.account_type.type_name,

        "status":
        account.status.status_name,

        "opening_date":
        str(account.opening_date),

        "balance": {

            "ledger":
            float(
                account.balance.ledger_balance
            ),

            "available":
            float(
                account.balance.available_balance
            )

        }

    }), 200


# =====================================================
# Freeze Account
# =====================================================

@account_routes.route(
    "/<int:account_id>/freeze",
    methods=["PATCH"]
)
@jwt_required()
def freeze(account_id):

    try:

        account = freeze_account(
            account_id
        )

        return jsonify({

            "message":
            "Account frozen successfully",

            "status":
            account.status.status_name

        }), 200


    except Exception as e:

        return jsonify({

            "error":
            str(e)

        }), 400


# =====================================================
# Close Account
# =====================================================

@account_routes.route(
    "/<int:account_id>/close",
    methods=["PATCH"]
)
@jwt_required()
def close(account_id):

    try:

        account = close_account(
            account_id
        )

        return jsonify({

            "message":
            "Account closed successfully",

            "status":
            account.status.status_name

        }), 200


    except Exception as e:

        return jsonify({

            "error":
            str(e)

        }), 400


# =====================================================
# Account Summary
# =====================================================

@account_routes.route(
    "/<int:account_id>/summary",
    methods=["GET"]
)
@jwt_required()
def account_summary(account_id):

    try:

        summary = get_account_summary(
            account_id
        )


        if summary is None:

            return jsonify({

                "message":
                "Account not found"

            }), 404


        return jsonify(
            summary
        ), 200


    except Exception as e:

        return jsonify({

            "error":
            str(e)

        }), 400


# =====================================================
# Account Balance
# =====================================================

@account_routes.route(
    "/<int:account_id>/balance",
    methods=["GET"]
)
@jwt_required()
def account_balance(account_id):

    try:

        account = get_account(
            account_id
        )


        if account is None:

            return jsonify({

                "message":
                "Account not found"

            }), 404


        return jsonify({

            "account_id":
            account.account_id,

            "account_number":
            account.account_number,

            "ledger_balance":
            float(
                account.balance.ledger_balance
            ),

            "available_balance":
            float(
                account.balance.available_balance
            )

        }), 200


    except Exception as e:

        return jsonify({

            "error":
            str(e)

        }), 400


# =====================================================
# Transaction History
# =====================================================

@account_routes.route(
    "/<int:account_id>/transactions",
    methods=["GET"]
)
@jwt_required()
def transaction_history(account_id):

    try:

        transactions = get_transaction_history(
            account_id
        )


        return jsonify({

            "transactions":
            transactions,

            "count":
            len(transactions)

        }), 200


    except Exception as e:

        return jsonify({

            "error":
            str(e)

        }), 400


# =====================================================
# Recent Transactions
# =====================================================

@account_routes.route(
    "/<int:account_id>/recent",
    methods=["GET"]
)
@jwt_required()
def recent_transactions(account_id):

    try:

        transactions = get_recent_transactions(
            account_id
        )


        return jsonify({

            "recent_transactions":
            transactions,

            "count":
            len(transactions)

        }), 200


    except Exception as e:

        return jsonify({

            "error":
            str(e)

        }), 400


# =====================================================
# Account Statement
# =====================================================

@account_routes.route(
    "/<int:account_id>/statement",
    methods=["GET"]
)
@jwt_required()
def account_statement(account_id):

    try:

        start_date = request.args.get(
            "start_date"
        )

        end_date = request.args.get(
            "end_date"
        )


        result, error = get_account_statement(

            account_id,

            start_date,

            end_date

        )


        if error:

            return jsonify({

                "error":
                error

            }), 404


        return jsonify(
            result
        ), 200


    except Exception as e:

        return jsonify({

            "error":
            str(e)

        }), 400


# =====================================================
# Health Check
# =====================================================

@account_routes.route(
    "/health",
    methods=["GET"]
)
def health():

    return jsonify({

        "service":
        "Accounts",

        "status":
        "Running"

    }), 200